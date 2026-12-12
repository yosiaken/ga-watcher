const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const ROOT_SECRET_PATH = path.join(__dirname, '..', 'client_secret.json');
const DATA_SECRET_PATH = path.join(DATA_DIR, 'client_secret.json');
const TOKENS_PATH = path.join(DATA_DIR, 'tokens.json');

const SCOPES = [
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile'
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getClientSecretPath() {
  if (fs.existsSync(DATA_SECRET_PATH)) return DATA_SECRET_PATH;
  if (fs.existsSync(ROOT_SECRET_PATH)) return ROOT_SECRET_PATH;
  return null;
}

function loadClientConfig(port = 3456) {
  const secretPath = getClientSecretPath();
  if (!secretPath) return null;

  try {
    const raw = JSON.parse(fs.readFileSync(secretPath, 'utf8'));
    const cfg = raw.web || raw.installed;
    if (!cfg || !cfg.client_id || !cfg.client_secret) {
      return null;
    }
    const defaultRedirect = `http://localhost:${port}/auth/callback`;
    return {
      clientId: cfg.client_id,
      clientSecret: cfg.client_secret,
      redirectUri: defaultRedirect,
      projectId: cfg.project_id || ''
    };
  } catch (err) {
    console.error('Failed to parse client_secret.json:', err.message);
    return null;
  }
}

function saveClientSecretJson(jsonContent, port = 3456) {
  ensureDataDir();
  const parsed = typeof jsonContent === 'string' ? JSON.parse(jsonContent) : jsonContent;
  const cfg = parsed.web || parsed.installed;
  if (!cfg || !cfg.client_id || !cfg.client_secret) {
    throw new Error('無效的 client_secret.json 格式（需包含 web 或 installed 憑證資訊）');
  }
  fs.writeFileSync(DATA_SECRET_PATH, JSON.stringify(parsed, null, 2), 'utf8');
  return loadClientConfig(port);
}

function saveClientCredentials({ clientId, clientSecret, projectId = '' }, port = 3456) {
  const cleanId = String(clientId || '').trim();
  const cleanSecret = String(clientSecret || '').trim();
  const cleanProject = String(projectId || '').trim() || 'ga-watcher';

  if (!cleanId) {
    throw new Error('請填寫 OAuth 用戶端 ID (Client ID)');
  }
  if (!cleanSecret) {
    throw new Error('請填寫 OAuth 用戶端密鑰 (Client Secret)');
  }

  const generated = {
    web: {
      client_id: cleanId,
      project_id: cleanProject,
      auth_uri: 'https://accounts.google.com/o/oauth2/auth',
      token_uri: 'https://oauth2.googleapis.com/token',
      auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
      client_secret: cleanSecret,
      redirect_uris: [`http://localhost:${port}/auth/callback`]
    }
  };

  return saveClientSecretJson(generated, port);
}

function loadTokens() {
  if (!fs.existsSync(TOKENS_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  } catch (err) {
    return null;
  }
}

function saveTokens(tokens) {
  ensureDataDir();
  const existing = loadTokens() || {};
  const merged = {
    ...existing,
    ...tokens,
    updated_at: Date.now()
  };
  if (tokens.expires_in) {
    merged.expiry_date = Date.now() + (tokens.expires_in - 60) * 1000;
  }
  fs.writeFileSync(TOKENS_PATH, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function clearTokens() {
  if (fs.existsSync(TOKENS_PATH)) {
    fs.unlinkSync(TOKENS_PATH);
  }
}

function getAuthUrl(port = 3456) {
  const config = loadClientConfig(port);
  if (!config) {
    throw new Error('尚未設定 client_secret.json');
  }
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent'
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function exchangeCodeForTokens(code, port = 3456) {
  const config = loadClientConfig(port);
  if (!config) {
    throw new Error('找不到 client_secret.json');
  }

  const body = new URLSearchParams({
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    grant_type: 'authorization_code'
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.error || 'Token 交換失敗');
  }

  // Fetch user profile if possible
  let userInfo = null;
  try {
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${data.access_token}` }
    });
    if (userRes.ok) {
      userInfo = await userRes.json();
    }
  } catch (e) {
    // ignore
  }

  return saveTokens({ ...data, user: userInfo });
}

async function getValidAccessToken(port = 3456) {
  const tokens = loadTokens();
  if (!tokens || !tokens.access_token) {
    return null;
  }

  if (tokens.expiry_date && Date.now() < tokens.expiry_date) {
    return tokens.access_token;
  }

  if (!tokens.refresh_token) {
    return null;
  }

  const config = loadClientConfig(port);
  if (!config) {
    return null;
  }

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: tokens.refresh_token,
    grant_type: 'refresh_token'
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });

  const data = await res.json();
  if (!res.ok) {
    console.error('Failed to refresh token:', data);
    return null;
  }

  const updated = saveTokens(data);
  return updated.access_token;
}

function getAuthStatus(port = 3456) {
  const config = loadClientConfig(port);
  const tokens = loadTokens();
  const hasAnalyticsScope = Boolean(
    tokens?.scope &&
    (tokens.scope.includes('analytics.readonly') || tokens.scope.includes('https://www.googleapis.com/auth/analytics'))
  );
  return {
    hasClientSecret: Boolean(config),
    projectId: config?.projectId || null,
    redirectUri: `http://localhost:${port}/auth/callback`,
    isAuthenticated: Boolean(tokens && (tokens.refresh_token || tokens.access_token)),
    hasAnalyticsScope,
    grantedScope: tokens?.scope || null,
    user: tokens?.user || null,
    updatedAt: tokens?.updated_at || null
  };
}

module.exports = {
  loadClientConfig,
  saveClientSecretJson,
  saveClientCredentials,
  loadTokens,
  clearTokens,
  getAuthUrl,
  exchangeCodeForTokens,
  getValidAccessToken,
  getAuthStatus
};
