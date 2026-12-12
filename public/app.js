const COUNTRY_NAMES_ZH = {
  TW: '台灣',
  HK: '香港',
  MO: '澳門',
  US: '美國',
  JP: '日本',
  KR: '韓國',
  SG: '新加坡',
  MY: '馬來西亞',
  CN: '中國',
  CA: '加拿大',
  GB: '英國',
  AU: '澳洲',
  DE: '德國',
  FR: '法國',
  NL: '荷蘭',
  VN: '越南',
  TH: '泰國',
  ID: '印尼',
  PH: '菲律賓',
  IN: '印度',
  NZ: '紐西蘭'
};

function getCountryFlag(countryCode) {
  if (!countryCode || countryCode.length !== 2 || countryCode === 'UN') return '🌐';
  const code = countryCode.toUpperCase();
  const offset = 127397;
  return String.fromCodePoint(code.charCodeAt(0) + offset, code.charCodeAt(1) + offset);
}

function t(key, vars) {
  return window.I18N ? window.I18N.t(key, vars) : key;
}

function formatCountryLabel(countryName, countryCode) {
  const flag = getCountryFlag(countryCode);
  const lang = window.I18N ? window.I18N.getLang() : 'zh';
  if (lang === 'zh') {
    const zh = COUNTRY_NAMES_ZH[countryCode?.toUpperCase()];
    if (zh) return `${flag} ${zh} (${countryCode})`;
  }
  return `${flag} ${countryName}`;
}

function formatNum(num) {
  return Number(num || 0).toLocaleString('en-US');
}

function formatDuration(seconds) {
  const s = Math.round(seconds || 0);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return t('durationFmt', { m: mins, s: String(rem).padStart(2, '0') });
}

function renderGrowthBadge(val) {
  const n = Number(val || 0);
  if (n > 0) {
    return `<span class="growth-badge up">▲ +${n}%</span>`;
  } else if (n < 0) {
    return `<span class="growth-badge down">▼ ${n}%</span>`;
  }
  return `<span class="growth-badge neutral">0%</span>`;
}

/**
 * Generate smooth SVG Sparkline for cards
 */
function buildSparklineSvg(dailyTrend, metric = 'activeUsers', isPositive = true) {
  if (!dailyTrend || dailyTrend.length === 0) {
    return `<div style="height:56px;display:flex;align-items:center;color:#64748b;font-size:12px;">無趨勢資料</div>`;
  }
  const values = dailyTrend.map(d => Number(d[metric] || 0));
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const range = Math.max(maxVal - minVal, 1);

  const width = 320;
  const height = 52;
  const padX = 4;
  const padY = 6;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const points = values.map((v, i) => {
    const x = padX + (i / Math.max(values.length - 1, 1)) * usableW;
    const y = padY + usableH - ((v - minVal) / range) * usableH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1][0]},${height} L${points[0][0]},${height} Z`;

  const strokeColor = isPositive ? '#10b981' : '#f43f5e';
  const gradId = `grad_${Math.random().toString(36).slice(2, 9)}`;
  const lastPt = points[points.length - 1];

  return `
    <svg viewBox="0 0 ${width} ${height}" class="sparkline-svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.32" />
          <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${gradId})" />
      <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="3.5" fill="${strokeColor}" />
    </svg>
  `;
}

/**
 * Generate Large SVG Chart for Detail Modal
 */
function buildLargeChartSvg(dailyTrend, metric = 'activeUsers') {
  if (!dailyTrend || dailyTrend.length === 0) {
    return `<div style="height:220px;display:flex;align-items:center;justify-content:center;color:#64748b;">無每日資料</div>`;
  }

  const values = dailyTrend.map(d => Number(d[metric] || 0));
  const maxVal = Math.max(...values, 10);
  const minVal = 0;
  const range = Math.max(maxVal - minVal, 1);

  const width = 980;
  const height = 215;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 32;
  const usableW = width - padLeft - padRight;
  const usableH = height - padTop - padBottom;

  const points = values.map((v, i) => {
    const x = padLeft + (i / Math.max(values.length - 1, 1)) * usableW;
    const y = padTop + usableH - ((v - minVal) / range) * usableH;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      val: v,
      date: dailyTrend[i].shortDate
    };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x},${padTop + usableH} L${points[0].x},${padTop + usableH} Z`;

  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const gridStroke = isLight ? '#cbd5e1' : '#26334d';
  const axisColor = isLight ? '#475569' : '#94a3b8';
  const dotStroke = isLight ? '#ffffff' : '#0b0f19';
  const dotLabelColor = isLight ? '#334155' : '#cbd5e1';

  // Horizontal grid lines (3 lines)
  const gridLines = [0, 0.5, 1].map(ratio => {
    const y = Number((padTop + usableH * (1 - ratio)).toFixed(1));
    const labelVal = Math.round(minVal + range * ratio);
    return `
      <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="${gridStroke}" stroke-dasharray="4 4" stroke-width="1" />
      <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${formatNum(labelVal)}</text>
    `;
  }).join('');

  // X-axis date labels (show up to 10 evenly spaced labels)
  const step = Math.max(1, Math.ceil(points.length / 10));
  const xLabels = points.map((p, idx) => {
    if (idx % step !== 0 && idx !== points.length - 1) return '';
    return `<text x="${p.x}" y="${height - 8}" text-anchor="middle" fill="${axisColor}" font-size="11">${p.date}</text>`;
  }).join('');

  const dots = points.map(p => `
    <g class="chart-dot-group">
      <circle cx="${p.x}" cy="${p.y}" r="4" fill="#3b82f6" stroke="${dotStroke}" stroke-width="2">
        <title>${p.date}: ${formatNum(p.val)}</title>
      </circle>
      ${points.length <= 14 ? `<text x="${p.x}" y="${p.y - 8}" text-anchor="middle" fill="${dotLabelColor}" font-size="10">${formatNum(p.val)}</text>` : ''}
    </g>
  `).join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:100%;overflow:visible;">
      <defs>
        <linearGradient id="largeChartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#largeChartGrad)" />
      <path d="${linePath}" fill="none" stroke="#3b82f6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      ${dots}
      ${xLabels}
    </svg>
  `;
}

// Application State
const state = {
  days: 7,
  startDate: '',
  endDate: '',
  view: 'grid', // 'grid' | 'table'
  search: '',
  account: 'ALL',
  sort: 'users_desc',
  forceDemo: false,
  dashboard: null,
  authStatus: null,
  settings: {
    hiddenAccounts: [],
    hiddenProperties: []
  },
  visibilitySearch: '',
  selectedSite: null,
  selectedModalMetric: 'activeUsers'
};

function isSiteHidden(site) {
  const hiddenAcc = state.settings?.hiddenAccounts || [];
  const hiddenProp = state.settings?.hiddenProperties || [];
  return (
    (site.accountName && hiddenAcc.includes(site.accountName)) ||
    hiddenProp.includes(site.propertyId)
  );
}

function getVisibleSites() {
  return (state.dashboard?.sites || []).filter(s => !isSiteHidden(s));
}

async function persistSettings() {
  try {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state.settings)
    });
  } catch (err) {
    console.error('儲存顯示設定失敗:', err);
  }
}

function getRangeDisplayLabel() {
  const d = state.dashboard;
  if (d?.isCustomRange && d.startDate && d.endDate) {
    return t('rangeCustomFmt', { start: d.startDate, end: d.endDate, days: d.days });
  }
  return t('rangeLastDaysFmt', { days: d?.days || state.days });
}

async function loadDashboard({ refresh = false } = {}) {
  const loadingEl = document.getElementById('loadingState');
  const gridEl = document.getElementById('sitesGrid');
  const tableWrapEl = document.getElementById('sitesTableWrap');
  const refreshBtn = document.getElementById('refreshBtn');

  loadingEl.style.display = 'block';
  gridEl.style.opacity = '0.4';
  refreshBtn.classList.add('disabled');

  try {
    const params = new URLSearchParams({ days: String(state.days) });
    if (state.startDate && state.endDate) {
      params.set('startDate', state.startDate);
      params.set('endDate', state.endDate);
    }
    if (refresh) params.set('refresh', '1');
    if (state.forceDemo) params.set('mode', 'demo');
    if (window.I18N) params.set('lang', window.I18N.getLang());

    const res = await fetch(`/api/dashboard?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || '載入失敗');
    }

    state.dashboard = data;
    if (data.settings) {
      state.settings = {
        hiddenAccounts: Array.isArray(data.settings.hiddenAccounts) ? data.settings.hiddenAccounts : [],
        hiddenProperties: Array.isArray(data.settings.hiddenProperties) ? data.settings.hiddenProperties : []
      };
    }
    if (data.startDate && data.endDate) {
      const startEl = document.getElementById('startDateInput');
      const endEl = document.getElementById('endDateInput');
      if (startEl && endEl) {
        startEl.value = data.startDate;
        endEl.value = data.endDate;
      }
    }
    if (data.authStatus) {
      state.authStatus = data.authStatus;
    } else {
      const authRes = await fetch('/api/auth/status');
      state.authStatus = await authRes.json();
    }

    populateAccountFilter();
    renderAll();

    // First-run auto-guide: open setup wizard automatically if no client_secret.json exists yet
    if (!state.authStatus?.hasClientSecret && !sessionStorage.getItem('ga_watcher_setup_dismissed')) {
      openAuthModal();
    }
  } catch (err) {
    alert(`載入數據時發生錯誤：${err.message}`);
  } finally {
    loadingEl.style.display = 'none';
    gridEl.style.opacity = '1';
    refreshBtn.classList.remove('disabled');
  }
}

function populateAccountFilter() {
  const select = document.getElementById('accountFilter');
  const currentVal = state.account;
  const sites = getVisibleSites();
  const accounts = Array.from(new Set(sites.map(s => s.accountName).filter(Boolean)));

  select.innerHTML = `<option value="ALL">${t('allAccounts')} (${sites.length})</option>` +
    accounts.map(acc => {
      const count = sites.filter(s => s.accountName === acc).length;
      return `<option value="${acc}">${acc} (${count})</option>`;
    }).join('');

  if (accounts.includes(currentVal)) {
    select.value = currentVal;
  } else {
    state.account = 'ALL';
    select.value = 'ALL';
  }
}

function getFilteredAndSortedSites() {
  const sites = [...getVisibleSites()];
  const q = state.search.trim().toLowerCase();

  const filtered = sites.filter(site => {
    if (state.account !== 'ALL' && site.accountName !== state.account) {
      return false;
    }
    if (!q) return true;
    return (
      (site.displayName || '').toLowerCase().includes(q) ||
      (site.accountName || '').toLowerCase().includes(q) ||
      (site.propertyId || '').toLowerCase().includes(q)
    );
  });

  filtered.sort((a, b) => {
    const sa = a.summary || {};
    const sb = b.summary || {};
    switch (state.sort) {
      case 'users_desc':
        return (sb.activeUsers || 0) - (sa.activeUsers || 0);
      case 'growth_desc':
        return (sb.activeUsersGrowth || 0) - (sa.activeUsersGrowth || 0);
      case 'growth_asc':
        return (sa.activeUsersGrowth || 0) - (sb.activeUsersGrowth || 0);
      case 'views_desc':
        return (sb.pageViews || 0) - (sa.pageViews || 0);
      case 'realtime_desc':
        return (b.realtimeUsers || 0) - (a.realtimeUsers || 0);
      case 'name_asc':
        return (a.displayName || '').localeCompare(b.displayName || '', 'zh-Hant');
      default:
        return 0;
    }
  });

  return filtered;
}

function renderTopbarAndSummary() {
  const data = state.dashboard;
  if (!data) return;

  const isLive = data.mode === 'live';
  const modePill = document.getElementById('modePill');
  const subtitle = document.getElementById('statusSubtitle');
  const noticeBanner = document.getElementById('noticeBanner');
  const authBtnText = document.getElementById('authBtnText');

  if (isLive) {
    modePill.textContent = t('modeLivePill', { n: data.totalSites });
    modePill.className = 'mode-pill live';
    const email = state.authStatus?.user?.email || 'Google Account';
    subtitle.textContent = t('subtitleLive', {
      email,
      cache: data.fromCache ? t('cacheLabelHit') : t('cacheLabelFresh')
    });
    noticeBanner.style.display = 'none';
    authBtnText.textContent = t('accountSettings');
  } else {
    modePill.textContent = t('modeDemoPill', { n: data.totalSites });
    modePill.className = 'mode-pill';
    noticeBanner.style.display = 'flex';
    const noticeText = document.getElementById('noticeText');
    const noticeBtn = document.getElementById('noticeConnectBtn');

    if (state.authStatus?.isAuthenticated && !state.authStatus?.hasAnalyticsScope) {
      subtitle.textContent = t('subtitleMissingScope', { email: state.authStatus.user?.email || '' });
      noticeText.innerHTML = t('noticeMissingScopeHtml');
      noticeBtn.textContent = t('noticeReauthBtn');
      noticeBtn.onclick = () => { window.location.href = '/auth/login'; };
      authBtnText.textContent = t('reauthGa4');
    } else if (data.apiError) {
      subtitle.textContent = t('subtitleApiError', { err: data.apiError });
      noticeText.innerHTML = t('noticeApiErrorHtml', { err: data.apiError });
      noticeBtn.textContent = t('noticeSettingsBtn');
      noticeBtn.onclick = openAuthModal;
      authBtnText.textContent = t('accountSettings');
    } else {
      subtitle.textContent = t('subtitleDemo');
      noticeText.innerHTML = t('noticeDemoHtml');
      noticeBtn.textContent = t('noticeConnectBtn');
      noticeBtn.onclick = openAuthModal;
      authBtnText.textContent = t('connectGoogle');
    }
  }

  // Aggregate Global KPIs (visible sites only)
  const allSites = data.sites || [];
  const sites = getVisibleSites();
  const hiddenCount = allSites.length - sites.length;

  const visBtn = document.getElementById('manageVisibilityBtn');
  const visBtnText = document.getElementById('visibilityBtnText');
  if (visBtn && visBtnText) {
    if (hiddenCount > 0) {
      visBtnText.textContent = t('visibilityHiddenFmt', { n: hiddenCount });
      visBtn.classList.add('btn-has-hidden');
    } else {
      visBtnText.textContent = t('visibilityManage');
      visBtn.classList.remove('btn-has-hidden');
    }
  }

  let totalRealtime = 0;
  let totalUsers = 0;
  let totalPrevUsers = 0;
  let totalSessions = 0;
  let totalPrevSessions = 0;
  let totalViews = 0;
  let totalPrevViews = 0;
  const globalCountryMap = new Map();

  for (const s of sites) {
    totalRealtime += Number(s.realtimeUsers || 0);
    const sum = s.summary || {};
    totalUsers += Number(sum.activeUsers || 0);
    totalPrevUsers += Number(sum.prevActiveUsers || 0);
    totalSessions += Number(sum.sessions || 0);
    totalPrevSessions += Number(sum.prevSessions || 0);
    totalViews += Number(sum.pageViews || 0);
    totalPrevViews += Number(sum.prevPageViews || 0);

    for (const c of s.countries || []) {
      const key = c.countryCode || c.country;
      const existing = globalCountryMap.get(key) || {
        country: c.country,
        countryCode: c.countryCode,
        activeUsers: 0
      };
      existing.activeUsers += Number(c.activeUsers || 0);
      globalCountryMap.set(key, existing);
    }
  }

  const calcPct = (curr, prev) => {
    if (!prev) return curr > 0 ? 100 : 0;
    return Number((((curr - prev) / prev) * 100).toFixed(1));
  };

  const sitesUnit = t('sitesUnit');
  document.getElementById('totalSitesVal').textContent = hiddenCount > 0
    ? `${sites.length} / ${allSites.length} ${sitesUnit}`
    : `${sites.length} ${sitesUnit}`;
  document.getElementById('totalRealtimeVal').textContent = formatNum(totalRealtime);
  const updatedTime = new Date(data.updatedAt).toLocaleString(
    window.I18N?.getLang() === 'en' ? 'en-US' : 'zh-TW',
    {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }
  );
  document.getElementById('updatedTimeText').textContent = `${t('lastUpdated')}: ${updatedTime}`;

  document.getElementById('totalUsersVal').textContent = formatNum(totalUsers);
  document.getElementById('totalUsersGrowth').outerHTML = `<span id="totalUsersGrowth">${renderGrowthBadge(calcPct(totalUsers, totalPrevUsers))}</span>`;

  document.getElementById('totalSessionsVal').textContent = formatNum(totalSessions);
  document.getElementById('totalSessionsGrowth').outerHTML = `<span id="totalSessionsGrowth">${renderGrowthBadge(calcPct(totalSessions, totalPrevSessions))}</span>`;

  document.getElementById('totalViewsVal').textContent = formatNum(totalViews);
  document.getElementById('totalViewsGrowth').outerHTML = `<span id="totalViewsGrowth">${renderGrowthBadge(calcPct(totalViews, totalPrevViews))}</span>`;

  // Top 5 Global Countries
  const sortedGlobalCountries = Array.from(globalCountryMap.values())
    .sort((a, b) => b.activeUsers - a.activeUsers)
    .slice(0, 5);
  const globalCountriesTotal = Array.from(globalCountryMap.values()).reduce((acc, c) => acc + c.activeUsers, 0) || 1;

  document.getElementById('globalCountriesList').innerHTML = sortedGlobalCountries.map(c => {
    const pct = ((c.activeUsers / globalCountriesTotal) * 100).toFixed(1);
    return `
      <div class="global-country-chip">
        <span>${formatCountryLabel(c.country, c.countryCode)}</span>
        <strong>${pct}%</strong>
        <span style="color:#64748b">(${formatNum(c.activeUsers)})</span>
      </div>
    `;
  }).join('');
}

function renderSitesGrid(sites) {
  const gridEl = document.getElementById('sitesGrid');

  if (sites.length === 0) {
    gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:48px;color:#94a3b8;">${t('noMatchingSites')}</div>`;
    return;
  }

  gridEl.innerHTML = sites.map(site => {
    const sum = site.summary || {};
    const isUp = (sum.activeUsersGrowth || 0) >= 0;
    const topCountries = (site.countries || []).slice(0, 4);
    const trendFirst = site.dailyTrend?.[0]?.shortDate || '';
    const trendLast = site.dailyTrend?.[site.dailyTrend.length - 1]?.shortDate || '';

    return `
      <article class="site-card" data-prop-id="${site.propertyId}">
        <div class="card-header">
          <div class="card-title-group">
            <div class="card-meta-row">
              <span class="account-tag">${site.accountName || 'GA4'}</span>
              <span class="prop-id-tag">#${site.propertyId}</span>
            </div>
            <h2 class="card-title" title="${site.displayName}">${site.displayName}</h2>
          </div>
          <span class="realtime-pill">
            <span class="pulse-dot"></span> ${formatNum(site.realtimeUsers)} ${t('onlineShort')}
          </span>
        </div>

        ${site.error ? `<div style="color:#f43f5e;font-size:12px;background:rgba(244,63,94,0.1);padding:8px;border-radius:6px;">⚠️ ${site.error}</div>` : ''}

        <div class="card-kpis">
          <div class="kpi-item">
            <span class="kpi-label">${t('kpiUsers')}</span>
            <div class="kpi-val-row">
              <span class="kpi-val">${formatNum(sum.activeUsers)}</span>
            </div>
            <div style="margin-top:3px;">${renderGrowthBadge(sum.activeUsersGrowth)}</div>
          </div>

          <div class="kpi-item">
            <span class="kpi-label">${t('kpiSessions')}</span>
            <div class="kpi-val-row">
              <span class="kpi-val">${formatNum(sum.sessions)}</span>
            </div>
            <div style="margin-top:3px;">${renderGrowthBadge(sum.sessionsGrowth)}</div>
          </div>

          <div class="kpi-item">
            <span class="kpi-label">${t('kpiViews')}</span>
            <div class="kpi-val-row">
              <span class="kpi-val">${formatNum(sum.pageViews)}</span>
            </div>
            <div style="margin-top:3px;">${renderGrowthBadge(sum.pageViewsGrowth)}</div>
          </div>
        </div>

        <div class="card-sparkline-box">
          <div class="section-mini-header">
            <span>${t('dailyTrendTitle', { range: getRangeDisplayLabel() })}</span>
            <span>${trendFirst} — ${trendLast}</span>
          </div>
          ${buildSparklineSvg(site.dailyTrend, 'activeUsers', isUp)}
        </div>

        <div class="card-countries">
          <div class="section-mini-header" style="margin-bottom:2px;">
            <span>${t('topCountriesCard')}</span>
            <span>${t('shareAndUsers')}</span>
          </div>
          ${topCountries.length > 0 ? topCountries.map(c => `
            <div class="country-row">
              <span class="country-name" title="${c.country}">${formatCountryLabel(c.country, c.countryCode)}</span>
              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.min(100, c.share)}%"></div>
              </div>
              <span class="country-stat">${c.share}% (${formatNum(c.activeUsers)})</span>
            </div>
          `).join('') : `<div style="font-size:12px;color:#64748b;">${t('noCountryData')}</div>`}
        </div>
      </article>
    `;
  }).join('');

  // Attach click handlers to open detail modal
  gridEl.querySelectorAll('.site-card').forEach(card => {
    card.addEventListener('click', () => {
      const propId = card.getAttribute('data-prop-id');
      openDetailModal(propId);
    });
  });
}

function renderSitesTable(sites) {
  const tbody = document.getElementById('sitesTableBody');
  tbody.innerHTML = sites.map(site => {
    const sum = site.summary || {};
    const isUp = (sum.activeUsersGrowth || 0) >= 0;
    const top3 = (site.countries || []).slice(0, 3).map(c => `${getCountryFlag(c.countryCode)} ${c.share}%`).join(' &nbsp; ');

    return `
      <tr data-prop-id="${site.propertyId}">
        <td>
          <div style="font-weight:700;">${site.displayName}</div>
          <div style="font-size:11px;color:#64748b;font-family:monospace;">#${site.propertyId}</div>
        </td>
        <td><span class="account-tag">${site.accountName || 'GA4'}</span></td>
        <td class="num-col"><span class="realtime-pill"><span class="pulse-dot"></span> ${formatNum(site.realtimeUsers)}</span></td>
        <td class="num-col" style="font-weight:700;">${formatNum(sum.activeUsers)}</td>
        <td class="num-col">${renderGrowthBadge(sum.activeUsersGrowth)}</td>
        <td class="num-col">${formatNum(sum.sessions)}</td>
        <td class="num-col">${formatNum(sum.pageViews)}</td>
        <td style="width:150px;">${buildSparklineSvg(site.dailyTrend, 'activeUsers', isUp)}</td>
        <td style="font-size:12px;">${top3 || '--'}</td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('tr').forEach(row => {
    row.addEventListener('click', () => {
      openDetailModal(row.getAttribute('data-prop-id'));
    });
  });
}

function renderAll() {
  renderTopbarAndSummary();
  const filtered = getFilteredAndSortedSites();
  const gridEl = document.getElementById('sitesGrid');
  const tableWrapEl = document.getElementById('sitesTableWrap');

  if (state.view === 'grid') {
    gridEl.style.display = 'grid';
    tableWrapEl.style.display = 'none';
    renderSitesGrid(filtered);
  } else {
    gridEl.style.display = 'none';
    tableWrapEl.style.display = 'block';
    renderSitesTable(filtered);
  }
}

// Detail Modal
function openDetailModal(propertyId) {
  const site = (state.dashboard?.sites || []).find(s => s.propertyId === propertyId);
  if (!site) return;

  state.selectedSite = site;
  const sum = site.summary || {};

  document.getElementById('modalAccountTag').textContent = site.accountName || 'GA4';
  document.getElementById('modalPropIdTag').textContent = `Property ID: ${site.propertyId}`;
  document.getElementById('modalRealtime').textContent = formatNum(site.realtimeUsers);
  document.getElementById('modalSiteTitle').textContent = site.displayName;
  document.getElementById('modalDaysLabel').textContent = getRangeDisplayLabel();

  document.getElementById('modalKpiRow').innerHTML = `
    <div class="detail-kpi-box">
      <div class="kpi-label">${t('detailUsersLabel')}</div>
      <div class="kpi-val-row"><span class="kpi-val">${formatNum(sum.activeUsers)}</span> ${renderGrowthBadge(sum.activeUsersGrowth)}</div>
      <div class="summary-sub">${t('prevPeriodLabel')}${formatNum(sum.prevActiveUsers)}</div>
    </div>
    <div class="detail-kpi-box">
      <div class="kpi-label">${t('detailNewUsersLabel')}</div>
      <div class="kpi-val-row"><span class="kpi-val">${formatNum(sum.newUsers)}</span></div>
      <div class="summary-sub">${t('newUserShareFmt', { pct: sum.activeUsers ? Math.round((sum.newUsers / sum.activeUsers) * 100) : 0 })}</div>
    </div>
    <div class="detail-kpi-box">
      <div class="kpi-label">${t('detailSessionsLabel')}</div>
      <div class="kpi-val-row"><span class="kpi-val">${formatNum(sum.sessions)}</span> ${renderGrowthBadge(sum.sessionsGrowth)}</div>
      <div class="summary-sub">${t('prevPeriodLabel')}${formatNum(sum.prevSessions)}</div>
    </div>
    <div class="detail-kpi-box">
      <div class="kpi-label">${t('detailViewsLabel')}</div>
      <div class="kpi-val-row"><span class="kpi-val">${formatNum(sum.pageViews)}</span> ${renderGrowthBadge(sum.pageViewsGrowth)}</div>
      <div class="summary-sub">${t('prevPeriodLabel')}${formatNum(sum.prevPageViews)}</div>
    </div>
    <div class="detail-kpi-box">
      <div class="kpi-label">${t('detailEngagementLabel')}</div>
      <div class="kpi-val-row"><span class="kpi-val">${sum.engagementRate || 0}%</span></div>
      <div class="summary-sub">${t('avgDurationFmt', { dur: formatDuration(sum.avgSessionDuration) })}</div>
    </div>
  `;

  renderModalChart();

  // Countries list
  document.getElementById('modalCountriesList').innerHTML = (site.countries || []).map(c => `
    <div class="breakdown-item">
      <div class="breakdown-top">
        <span class="breakdown-title">${formatCountryLabel(c.country, c.countryCode)}</span>
        <span class="breakdown-val"><strong>${formatNum(c.activeUsers)}</strong> ${t('usersUnit')} (${c.share}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${Math.min(100, c.share)}%"></div>
      </div>
    </div>
  `).join('') || `<div style="color:#64748b;font-size:12px;">${t('noData')}</div>`;

  // Channels list
  document.getElementById('modalChannelsList').innerHTML = (site.channels || []).map(ch => `
    <div class="breakdown-item">
      <div class="breakdown-top">
        <span class="breakdown-title">${ch.channel}</span>
        <span class="breakdown-val"><strong>${formatNum(ch.sessions)}</strong> ${t('sessionsUnit')} (${ch.share}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${Math.min(100, ch.share)}%;background:linear-gradient(90deg,#10b981,#34d399);"></div>
      </div>
    </div>
  `).join('') || `<div style="color:#64748b;font-size:12px;">${t('noData')}</div>`;

  // Top Pages list
  const maxPageViews = Math.max(...(site.topPages || []).map(p => p.pageViews || 0), 1);
  document.getElementById('modalPagesList').innerHTML = (site.topPages || []).map(p => {
    const pct = Math.round(((p.pageViews || 0) / maxPageViews) * 100);
    return `
      <div class="breakdown-item">
        <div class="breakdown-top">
          <span class="breakdown-title" title="${p.title} (${p.path})">${p.path} <span style="color:#64748b;">— ${p.title}</span></span>
          <span class="breakdown-val"><strong>${formatNum(p.pageViews)}</strong> ${t('viewsUnit')}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#f59e0b,#fbbf24);"></div>
        </div>
      </div>
    `;
  }).join('') || `<div style="color:#64748b;font-size:12px;">${t('noData')}</div>`;

  document.getElementById('detailModal').style.display = 'flex';
}

function renderModalChart() {
  if (!state.selectedSite) return;
  document.getElementById('modalLargeChart').innerHTML = buildLargeChartSvg(
    state.selectedSite.dailyTrend,
    state.selectedModalMetric
  );
}

// Auth Modal
async function openAuthModal() {
  const res = await fetch('/api/auth/status');
  const status = await res.json();
  state.authStatus = status;

  const box = document.getElementById('authStatusBox');
  const loginLink = document.getElementById('googleLoginLink');
  const logoutBtn = document.getElementById('logoutBtn');
  const switchDemoBtn = document.getElementById('switchDemoBtn');
  const skipSetupBtn = document.getElementById('skipSetupBtn');
  document.getElementById('redirectUriCode').textContent = status.redirectUri;

  if (status.isAuthenticated && status.hasAnalyticsScope) {
    box.innerHTML = `✅ <strong>目前狀態：已完成 Google OAuth 授權</strong> ${status.user?.email ? `(${status.user.email})` : ''}`;
    loginLink.textContent = '🔄 重新授權 / 切換 Google 帳號';
    loginLink.classList.remove('disabled');
    logoutBtn.style.display = 'inline-flex';
    switchDemoBtn.style.display = 'inline-flex';
    switchDemoBtn.textContent = state.forceDemo ? '切換回真實 GA4 數據' : '暫時切換預覽展示數據';
    if (skipSetupBtn) skipSetupBtn.style.display = 'none';
  } else if (status.isAuthenticated && !status.hasAnalyticsScope) {
    box.innerHTML = `⚠️ <strong>已登入 (${status.user?.email || ''})，但未勾選 Google Analytics 權限！</strong><br/>請點擊下方「重新授權」按鈕，並在 Google 授權頁面中<strong>勾選「查看及下載您的 Google Analytics (分析) 資料」</strong>。`;
    loginLink.textContent = '🚀 重新授權（請記得打勾 GA 權限）';
    loginLink.classList.remove('disabled');
    logoutBtn.style.display = 'inline-flex';
    switchDemoBtn.style.display = 'none';
    if (skipSetupBtn) skipSetupBtn.style.display = 'none';
  } else if (status.hasClientSecret) {
    box.innerHTML = `☑️ <strong>已設定 client_secret.json 憑證檔</strong> — 請點擊下方「使用 Google 帳號登入授權」按鈕完成連結！`;
    loginLink.textContent = '🚀 使用 Google 帳號登入授權';
    loginLink.classList.remove('disabled');
    logoutBtn.style.display = 'none';
    switchDemoBtn.style.display = 'none';
    if (skipSetupBtn) skipSetupBtn.style.display = 'inline-flex';
  } else {
    box.innerHTML = `👋 <strong>首次執行設定精靈</strong> — 請依照下方 3 步驟填寫 OAuth Client ID 與 Client Secret，系統將自動產生 <code>data/client_secret.json</code>！`;
    loginLink.textContent = '🚀 使用 Google 帳號登入授權';
    loginLink.classList.add('disabled');
    logoutBtn.style.display = 'none';
    switchDemoBtn.style.display = 'none';
    if (skipSetupBtn) skipSetupBtn.style.display = 'inline-flex';
  }

  document.getElementById('authModal').style.display = 'flex';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Visibility Manager Modal
function openVisibilityModal() {
  state.visibilitySearch = '';
  const searchEl = document.getElementById('visibilitySearchInput');
  if (searchEl) searchEl.value = '';
  renderVisibilityList();
  document.getElementById('visibilityModal').style.display = 'flex';
}

function renderVisibilityList() {
  const allSites = state.dashboard?.sites || [];
  const hiddenAcc = new Set(state.settings?.hiddenAccounts || []);
  const hiddenProp = new Set(state.settings?.hiddenProperties || []);
  const q = state.visibilitySearch.trim().toLowerCase();

  const visibleCount = allSites.filter(s => !isSiteHidden(s)).length;
  const hiddenCount = allSites.length - visibleCount;
  document.getElementById('visibilitySummaryText').textContent = t('visSummaryFmt', {
    total: allSites.length,
    visible: visibleCount,
    hidden: hiddenCount
  });

  // Group sites by accountName
  const groups = new Map();
  for (const s of allSites) {
    const acc = s.accountName || '未分類帳戶';
    if (!groups.has(acc)) groups.set(acc, []);
    groups.get(acc).push(s);
  }

  const listEl = document.getElementById('visibilityList');
  const htmlParts = [];

  for (const [accName, props] of groups.entries()) {
    const accMatches = !q || accName.toLowerCase().includes(q);
    const matchingProps = accMatches
      ? props
      : props.filter(p =>
          (p.displayName || '').toLowerCase().includes(q) ||
          (p.propertyId || '').toLowerCase().includes(q)
        );

    if (matchingProps.length === 0) continue;

    const isAccHidden = hiddenAcc.has(accName);
    const hiddenInsideCount = props.filter(p => isAccHidden || hiddenProp.has(p.propertyId)).length;

    const propsHtml = matchingProps.map(p => {
      const isPropChecked = !isAccHidden && !hiddenProp.has(p.propertyId);
      return `
        <label class="vis-prop-row ${isPropChecked ? '' : 'is-hidden'}">
          <span class="vis-checkbox-label">
            <input
              type="checkbox"
              class="vis-prop-checkbox"
              data-acc="${encodeURIComponent(accName)}"
              data-prop-id="${escapeHtml(p.propertyId)}"
              ${isPropChecked ? 'checked' : ''}
            />
            <span class="vis-prop-name" title="${escapeHtml(p.displayName)}">${escapeHtml(p.displayName)}</span>
          </span>
          <span class="vis-prop-meta">#${escapeHtml(p.propertyId)}</span>
        </label>
      `;
    }).join('');

    htmlParts.push(`
      <div class="vis-account-group ${isAccHidden ? 'is-hidden' : ''}">
        <label class="vis-account-row">
          <span class="vis-checkbox-label">
            <input
              type="checkbox"
              class="vis-acc-checkbox"
              data-acc="${encodeURIComponent(accName)}"
              ${!isAccHidden ? 'checked' : ''}
            />
            <span class="vis-account-name">${escapeHtml(accName)}</span>
          </span>
          <span class="vis-badge ${isAccHidden ? 'hidden-tag' : ''}">
            ${isAccHidden ? t('visAccountHidden') : (hiddenInsideCount > 0 ? t('visAccountPartialFmt', { shown: props.length - hiddenInsideCount, total: props.length }) : t('visAccountShownFmt', { total: props.length }))}
          </span>
        </label>
        <div class="vis-prop-list">
          ${propsHtml}
        </div>
      </div>
    `);
  }

  listEl.innerHTML = htmlParts.length > 0
    ? htmlParts.join('')
    : '<div style="text-align:center;padding:28px;color:#64748b;font-size:13px;">找不到符合搜尋條件的帳戶或網站</div>';

  // Bind Account-level checkboxes
  listEl.querySelectorAll('.vis-acc-checkbox').forEach(cb => {
    cb.addEventListener('change', async () => {
      const accName = decodeURIComponent(cb.getAttribute('data-acc'));
      const accSet = new Set(state.settings.hiddenAccounts || []);
      const propSet = new Set(state.settings.hiddenProperties || []);

      if (cb.checked) {
        // Show entire account (and unhide its individual properties too)
        accSet.delete(accName);
        for (const p of (groups.get(accName) || [])) {
          propSet.delete(p.propertyId);
        }
      } else {
        // Hide entire account
        accSet.add(accName);
      }

      state.settings.hiddenAccounts = Array.from(accSet);
      state.settings.hiddenProperties = Array.from(propSet);
      populateAccountFilter();
      renderAll();
      renderVisibilityList();
      await persistSettings();
    });
  });

  // Bind Property-level checkboxes
  listEl.querySelectorAll('.vis-prop-checkbox').forEach(cb => {
    cb.addEventListener('change', async () => {
      const accName = decodeURIComponent(cb.getAttribute('data-acc'));
      const propId = cb.getAttribute('data-prop-id');
      const accSet = new Set(state.settings.hiddenAccounts || []);
      const propSet = new Set(state.settings.hiddenProperties || []);
      const accProps = groups.get(accName) || [];

      if (cb.checked) {
        if (accSet.has(accName)) {
          // Account was hidden: unhide account, hide all other properties in it except this one
          accSet.delete(accName);
          for (const p of accProps) {
            if (p.propertyId !== propId) propSet.add(p.propertyId);
          }
        }
        propSet.delete(propId);
      } else {
        propSet.add(propId);
      }

      state.settings.hiddenAccounts = Array.from(accSet);
      state.settings.hiddenProperties = Array.from(propSet);
      populateAccountFilter();
      renderAll();
      renderVisibilityList();
      await persistSettings();
    });
  });
}

// Event Listeners Setup
window.addEventListener('DOMContentLoaded', () => {
  // Check URL params for auth callback feedback
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('demo') === '1') {
    state.forceDemo = true;
    sessionStorage.setItem('ga_watcher_setup_dismissed', '1');
  }
  if (urlParams.get('auth_success') === '1') {
    window.history.replaceState({}, '', '/');
  } else if (urlParams.get('auth_error')) {
    alert(`Google 授權失敗：${urlParams.get('auth_error')}`);
    window.history.replaceState({}, '', '/');
  }

  // Period Tabs (7d / 14d / 30d / 90d)
  document.querySelectorAll('.period-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-tab').forEach(b => b.classList.remove('active'));
      document.getElementById('customDateBox')?.classList.remove('active');
      btn.classList.add('active');
      state.days = Number(btn.getAttribute('data-days'));
      state.startDate = '';
      state.endDate = '';
      loadDashboard({ refresh: false });
    });
  });

  // Custom Date Range Apply Button
  const applyDateBtn = document.getElementById('applyDateRangeBtn');
  if (applyDateBtn) {
    applyDateBtn.addEventListener('click', () => {
      const sVal = document.getElementById('startDateInput').value;
      const eVal = document.getElementById('endDateInput').value;
      if (!sVal || !eVal) {
        alert('請先選擇「開始日期」與「結束日期」');
        return;
      }
      document.querySelectorAll('.period-tab').forEach(b => b.classList.remove('active'));
      document.getElementById('customDateBox')?.classList.add('active');
      state.startDate = sVal;
      state.endDate = eVal;
      loadDashboard({ refresh: false });
    });
  }

  // Refresh Button
  document.getElementById('refreshBtn').addEventListener('click', () => {
    loadDashboard({ refresh: true });
  });

  // Search Input
  document.getElementById('searchInput').addEventListener('input', e => {
    state.search = e.target.value;
    renderAll();
  });

  // Account Filter
  document.getElementById('accountFilter').addEventListener('change', e => {
    state.account = e.target.value;
    renderAll();
  });

  // Sort Select
  document.getElementById('sortSelect').addEventListener('change', e => {
    state.sort = e.target.value;
    renderAll();
  });

  // View Toggle
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.view = btn.getAttribute('data-view');
      renderAll();
    });
  });

  // Detail Modal Close, Quick Hide & Metric Switch
  document.getElementById('closeDetailModal').addEventListener('click', () => {
    document.getElementById('detailModal').style.display = 'none';
  });
  document.getElementById('modalHideSiteBtn').addEventListener('click', async () => {
    if (!state.selectedSite) return;
    const propSet = new Set(state.settings.hiddenProperties || []);
    propSet.add(state.selectedSite.propertyId);
    state.settings.hiddenProperties = Array.from(propSet);
    document.getElementById('detailModal').style.display = 'none';
    populateAccountFilter();
    renderAll();

    // First-run auto-guide: open setup wizard automatically if no client_secret.json exists yet
    if (!state.authStatus?.hasClientSecret && !sessionStorage.getItem('ga_watcher_setup_dismissed')) {
      openAuthModal();
    }
    await persistSettings();
  });
  document.getElementById('detailModal').addEventListener('click', e => {
    if (e.target.id === 'detailModal') {
      document.getElementById('detailModal').style.display = 'none';
    }
  });

  // Visibility Manager Modal Events
  document.getElementById('manageVisibilityBtn').addEventListener('click', openVisibilityModal);
  document.getElementById('closeVisibilityModal').addEventListener('click', () => {
    document.getElementById('visibilityModal').style.display = 'none';
  });
  document.getElementById('visibilityModal').addEventListener('click', e => {
    if (e.target.id === 'visibilityModal') {
      document.getElementById('visibilityModal').style.display = 'none';
    }
  });
  document.getElementById('visibilitySearchInput').addEventListener('input', e => {
    state.visibilitySearch = e.target.value;
    renderVisibilityList();
  });
  document.getElementById('showAllVisibilityBtn').addEventListener('click', async () => {
    state.settings.hiddenAccounts = [];
    state.settings.hiddenProperties = [];
    populateAccountFilter();
    renderAll();

    // First-run auto-guide: open setup wizard automatically if no client_secret.json exists yet
    if (!state.authStatus?.hasClientSecret && !sessionStorage.getItem('ga_watcher_setup_dismissed')) {
      openAuthModal();
    }
    renderVisibilityList();
    await persistSettings();
  });
  document.querySelectorAll('#chartMetricSwitch .metric-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#chartMetricSwitch .metric-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedModalMetric = btn.getAttribute('data-metric');
      renderModalChart();
    });
  });

  // Auth Modal Open & Close
  const closeAuthModalFn = () => {
    sessionStorage.setItem('ga_watcher_setup_dismissed', '1');
    document.getElementById('authModal').style.display = 'none';
  };
  document.getElementById('authBtn').addEventListener('click', openAuthModal);
  document.getElementById('noticeConnectBtn').addEventListener('click', openAuthModal);
  document.getElementById('closeAuthModal').addEventListener('click', closeAuthModalFn);
  document.getElementById('skipSetupBtn')?.addEventListener('click', closeAuthModalFn);
  document.getElementById('authModal').addEventListener('click', e => {
    if (e.target.id === 'authModal') {
      closeAuthModalFn();
    }
  });

  // Credential Mode Tabs (Guided Form vs Upload JSON)
  document.querySelectorAll('#credModeTabs .cred-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#credModeTabs .cred-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.getAttribute('data-cred-tab');
      document.getElementById('credForm').style.display = mode === 'form' ? 'flex' : 'none';
      document.getElementById('uploadZone').style.display = mode === 'upload' ? 'flex' : 'none';
    });
  });

  // Guided Form Submit -> Auto-generate data/client_secret.json
  document.getElementById('credForm').addEventListener('submit', async e => {
    e.preventDefault();
    const clientId = document.getElementById('clientIdInput').value.trim();
    const clientSecret = document.getElementById('clientSecretInput').value.trim();
    const projectId = document.getElementById('projectIdInput').value.trim();
    const statusEl = document.getElementById('credFormStatus');
    const saveBtn = document.getElementById('saveCredFormBtn');

    saveBtn.classList.add('disabled');
    try {
      const res = await fetch('/api/auth/secret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, clientSecret, projectId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '儲存憑證失敗');

      statusEl.textContent = '✅ 已自動產生 data/client_secret.json！現在可點擊下方按鈕登入 Google';
      statusEl.style.color = '#10b981';
      document.getElementById('clientSecretInput').value = '';
      await openAuthModal();
    } catch (err) {
      statusEl.textContent = `❌ ${err.message}`;
      statusEl.style.color = '#f43f5e';
    } finally {
      saveBtn.classList.remove('disabled');
    }
  });

  // Copy Redirect URI
  document.getElementById('copyRedirectBtn').addEventListener('click', () => {
    const uri = document.getElementById('redirectUriCode').textContent;
    navigator.clipboard.writeText(uri);
    const btn = document.getElementById('copyRedirectBtn');
    btn.textContent = '已複製！';
    setTimeout(() => { btn.textContent = '複製'; }, 1500);
  });

  // Upload client_secret.json
  const fileInput = document.getElementById('secretFileInput');
  document.getElementById('selectFileBtn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await fetch('/api/auth/secret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSecretJson: text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '憑證格式錯誤');
      document.getElementById('uploadStatusText').textContent = `✅ 已成功載入 ${file.name}！現在可點擊下方按鈕登入`;
      document.getElementById('uploadStatusText').style.color = '#10b981';
      await openAuthModal();
    } catch (err) {
      alert(`上傳憑證失敗：${err.message}`);
    }
  });

  // Switch between Demo and Live
  document.getElementById('switchDemoBtn').addEventListener('click', () => {
    state.forceDemo = !state.forceDemo;
    document.getElementById('authModal').style.display = 'none';
    loadDashboard({ refresh: false });
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    if (!confirm('確定要登出並清除目前的 Google 授權憑證嗎？')) return;
    await fetch('/api/auth/logout', { method: 'POST' });
    state.forceDemo = false;
    document.getElementById('authModal').style.display = 'none';
    loadDashboard({ refresh: true });
  });

  // Apply initial theme (dark / light)
  const applyTheme = theme => {
    const tMode = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', tMode);
    localStorage.setItem('ga_watcher_theme', tMode);
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.textContent = tMode === 'light' ? '🌙' : '☀️';
    }
    if (state.selectedSite && document.getElementById('detailModal').style.display === 'flex') {
      renderModalChart();
    }
  };

  const paramTheme = urlParams.get('theme');
  const savedTheme = localStorage.getItem('ga_watcher_theme');
  applyTheme(paramTheme === 'light' || paramTheme === 'dark' ? paramTheme : (savedTheme || 'dark'));

  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current === 'light' ? 'dark' : 'light');
  });

  // Apply initial i18n translations
  if (window.I18N) {
    window.I18N.setLang(window.I18N.getLang());
  }

  // Language Toggle Button (EN / 繁體中文)
  document.getElementById('langToggleBtn')?.addEventListener('click', () => {
    if (!window.I18N) return;
    const nextLang = window.I18N.getLang() === 'en' ? 'zh' : 'en';
    window.I18N.setLang(nextLang);
    if (state.dashboard?.mode === 'demo') {
      loadDashboard({ refresh: false });
    } else {
      populateAccountFilter();
      renderAll();
    }
  });

  // Initial Load
  loadDashboard({ refresh: false });
});
