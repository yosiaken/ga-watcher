const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const {
  saveClientSecretJson,
  saveClientCredentials,
  clearTokens,
  getAuthUrl,
  exchangeCodeForTokens,
  getValidAccessToken,
  getAuthStatus
} = require('./src/googleAuth');

const {
  resolveRangeSpec,
  loadCachedDashboard,
  clearAllCache,
  fetchAllPropertiesDashboard
} = require('./src/gaClient');

const { buildMockDashboard } = require('./src/mockData');
const { loadSettings, saveSettings } = require('./src/settingsStore');

const PORT = Number(process.env.PORT || 3456);
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = parsedUrl.pathname;

    // 1. Auth Status
    if (pathname === '/api/auth/status' && req.method === 'GET') {
      return sendJson(res, 200, getAuthStatus(PORT));
    }

    // 2. Upload client_secret.json OR generate from form fields via UI
    if (pathname === '/api/auth/secret' && req.method === 'POST') {
      const rawBody = await readRequestBody(req);
      const payload = JSON.parse(rawBody || '{}');
      if (payload.clientSecretJson) {
        saveClientSecretJson(payload.clientSecretJson, PORT);
      } else {
        saveClientCredentials(
          {
            clientId: payload.clientId,
            clientSecret: payload.clientSecret,
            projectId: payload.projectId
          },
          PORT
        );
      }
      return sendJson(res, 200, {
        ok: true,
        status: getAuthStatus(PORT)
      });
    }

    // 3. Logout / Clear OAuth tokens
    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      clearTokens();
      clearAllCache();
      return sendJson(res, 200, {
        ok: true,
        status: getAuthStatus(PORT)
      });
    }

    // 4. Redirect to Google OAuth Login
    if (pathname === '/auth/login' && req.method === 'GET') {
      try {
        const authUrl = getAuthUrl(PORT);
        res.writeHead(302, { Location: authUrl });
        return res.end();
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(`<h3>無法啟動 Google OAuth 登入：${err.message}</h3><p><a href="/">返回儀表板</a></p>`);
      }
    }

    // 5. OAuth2 Callback
    if (pathname === '/auth/callback' && req.method === 'GET') {
      const code = parsedUrl.searchParams.get('code');
      const error = parsedUrl.searchParams.get('error');
      if (error) {
        res.writeHead(302, { Location: `/?auth_error=${encodeURIComponent(error)}` });
        return res.end();
      }
      if (!code) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end('Missing authorization code. <a href="/">返回首頁</a>');
      }
      try {
        const saved = await exchangeCodeForTokens(code, PORT);
        clearAllCache();
        const hasAnalytics = saved?.scope && saved.scope.includes('analytics');
        if (!hasAnalytics) {
          res.writeHead(302, { Location: '/?auth_missing_scope=1' });
          return res.end();
        }
        res.writeHead(302, { Location: '/?auth_success=1' });
        return res.end();
      } catch (err) {
        res.writeHead(302, { Location: `/?auth_error=${encodeURIComponent(err.message)}` });
        return res.end();
      }
    }

    // 5.5 Settings API (Hidden Accounts / Properties)
    if (pathname === '/api/settings' && req.method === 'GET') {
      return sendJson(res, 200, loadSettings());
    }

    if (pathname === '/api/settings' && req.method === 'POST') {
      const rawBody = await readRequestBody(req);
      const payload = JSON.parse(rawBody || '{}');
      const saved = saveSettings(payload);
      return sendJson(res, 200, { ok: true, settings: saved });
    }

    // 6. Dashboard Data API
    if (pathname === '/api/dashboard' && req.method === 'GET') {
      const daysParam = Number(parsedUrl.searchParams.get('days')) || 7;
      const startDateParam = parsedUrl.searchParams.get('startDate') || '';
      const endDateParam = parsedUrl.searchParams.get('endDate') || '';
      const rangeSpec = resolveRangeSpec({
        days: daysParam,
        startDate: startDateParam,
        endDate: endDateParam
      });

      const forceRefresh = parsedUrl.searchParams.get('refresh') === '1';
      const forceDemo = parsedUrl.searchParams.get('mode') === 'demo';
      const langParam = parsedUrl.searchParams.get('lang') === 'en' ? 'en' : 'zh';
      const settings = loadSettings();

      if (forceDemo) {
        return sendJson(res, 200, {
          ...buildMockDashboard(rangeSpec, langParam),
          settings: { hiddenAccounts: [], hiddenProperties: [] }
        });
      }

      const authStatus = getAuthStatus(PORT);
      const accessToken = await getValidAccessToken(PORT);
      if (!accessToken || !authStatus.hasAnalyticsScope) {
        // Not authenticated yet or missing analytics scope -> return demo data with authStatus
        const demoData = buildMockDashboard(rangeSpec, langParam);
        return sendJson(res, 200, {
          ...demoData,
          authStatus,
          settings
        });
      }

      if (!forceRefresh) {
        const cached = loadCachedDashboard(rangeSpec.cacheKey, rangeSpec);
        if (cached) {
          return sendJson(res, 200, {
            ...cached,
            fromCache: true,
            authStatus,
            settings
          });
        }
      }

      try {
        const liveData = await fetchAllPropertiesDashboard(accessToken, rangeSpec);
        return sendJson(res, 200, {
          ...liveData,
          fromCache: false,
          authStatus,
          settings
        });
      } catch (apiErr) {
        console.error('GA4 API fetch error:', apiErr);
        const demoData = buildMockDashboard(rangeSpec);
        return sendJson(res, 200, {
          ...demoData,
          apiError: apiErr.message,
          authStatus,
          settings
        });
      }
    }

    // 7. Static files from public/
    let filePath = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
    const fullPath = path.join(PUBLIC_DIR, safePath);

    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🚀 GA-Watcher 多網站流量戰情室已啟動！`);
  console.log(`👉 請打開瀏覽器前往: http://localhost:${PORT}`);
  console.log(`==================================================\n`);
});
