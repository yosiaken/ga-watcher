const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour for live/relative ranges
const HISTORICAL_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours for completed historical custom ranges

function getCacheFilePath(cacheKey) {
  const safeKey = String(cacheKey).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA_DIR, `cache_${safeKey}.json`);
}

function isCacheFresh(cached, rangeSpec = null) {
  if (!cached || !cached.updatedAt) return false;
  const updatedDate = new Date(cached.updatedAt);
  if (isNaN(updatedDate.getTime())) return false;

  const now = new Date();
  const ageMs = now.getTime() - updatedDate.getTime();
  if (ageMs < 0) return false;

  const todayStr = formatDateYYYYMMDD(now);
  const updatedDayStr = formatDateYYYYMMDD(updatedDate);

  // If custom range ended strictly before today, allow longer 24h cache
  if (rangeSpec && rangeSpec.isCustom && rangeSpec.endDate && rangeSpec.endDate < todayStr) {
    return ageMs < HISTORICAL_CACHE_TTL_MS;
  }

  // For relative ranges (7d/14d/30d/90d) or ranges including today:
  // must be updated today and within 1 hour
  if (updatedDayStr !== todayStr) return false;
  if (rangeSpec?.endDate && cached.endDate && cached.endDate !== rangeSpec.endDate) return false;
  return ageMs < CACHE_TTL_MS;
}

function loadCachedDashboard(cacheKey = '7d', rangeSpec = null) {
  const file = getCacheFilePath(cacheKey);
  if (!fs.existsSync(file)) return null;
  try {
    const cached = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!isCacheFresh(cached, rangeSpec)) {
      return null;
    }
    return cached;
  } catch (e) {
    return null;
  }
}

function saveCachedDashboard(cacheKey, payload) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const file = getCacheFilePath(cacheKey);
  fs.writeFileSync(file, JSON.stringify(payload, null, 2), 'utf8');
}

function clearAllCache() {
  if (!fs.existsSync(DATA_DIR)) return;
  for (const name of fs.readdirSync(DATA_DIR)) {
    if (name.startsWith('cache_') && name.endsWith('.json')) {
      fs.unlinkSync(path.join(DATA_DIR, name));
    }
  }
}

/**
 * List all GA4 properties accessible by the authenticated user
 */
async function listGA4Properties(accessToken) {
  let properties = [];
  let pageToken = '';

  do {
    const url = new URL('https://analyticsadmin.googleapis.com/v1beta/accountSummaries');
    url.searchParams.set('pageSize', '200');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const data = await res.json();
    if (!res.ok) {
      const msg = data.error?.message || '無法取得 GA4 資源清單，請確認已在 Google Cloud 啟用 Google Analytics Admin API';
      throw new Error(msg);
    }

    const summaries = data.accountSummaries || [];
    for (const acc of summaries) {
      const accountName = acc.displayName || acc.account;
      const propList = acc.propertySummaries || [];
      for (const prop of propList) {
        const propertyId = (prop.property || '').replace('properties/', '');
        if (propertyId) {
          properties.push({
            propertyId,
            propertyResource: prop.property,
            displayName: prop.displayName || `Property ${propertyId}`,
            accountName,
            propertyType: prop.propertyType || 'PROPERTY_TYPE_ORDINARY'
          });
        }
      }
    }

    pageToken = data.nextPageToken || '';
  } while (pageToken);

  return properties;
}

function formatDateYYYYMMDD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDate(yyyyMmDd) {
  const parts = String(yyyyMmDd || '').split('-').map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return isNaN(d.getTime()) ? null : d;
}

function resolveRangeSpec(options = {}) {
  let startCurrent;
  let endCurrent;
  let isCustom = false;

  const parsedStart = parseLocalDate(options.startDate);
  const parsedEnd = parseLocalDate(options.endDate);

  if (parsedStart && parsedEnd) {
    isCustom = true;
    if (parsedStart <= parsedEnd) {
      startCurrent = parsedStart;
      endCurrent = parsedEnd;
    } else {
      startCurrent = parsedEnd;
      endCurrent = parsedStart;
    }
  } else {
    const days = Math.max(1, Math.min(366, Number(options.days) || 7));
    endCurrent = new Date();
    endCurrent.setHours(0, 0, 0, 0);
    startCurrent = new Date(endCurrent);
    startCurrent.setDate(startCurrent.getDate() - (days - 1));
  }

  const spanDays = Math.max(
    1,
    Math.min(366, Math.round((endCurrent - startCurrent) / 86400000) + 1)
  );

  const endPrev = new Date(startCurrent);
  endPrev.setDate(endPrev.getDate() - 1);
  const startPrev = new Date(endPrev);
  startPrev.setDate(startPrev.getDate() - (spanDays - 1));

  const startStr = formatDateYYYYMMDD(startCurrent);
  const endStr = formatDateYYYYMMDD(endCurrent);
  const prevStartStr = formatDateYYYYMMDD(startPrev);
  const prevEndStr = formatDateYYYYMMDD(endPrev);

  const cacheKey = isCustom ? `${startStr}_${endStr}` : `${spanDays}d`;

  return {
    isCustom,
    days: spanDays,
    startDate: startStr,
    endDate: endStr,
    prevStartDate: prevStartStr,
    prevEndDate: prevEndStr,
    cacheKey,
    current: {
      startDate: startStr,
      endDate: endStr,
      name: 'current'
    },
    previous: {
      startDate: prevStartStr,
      endDate: prevEndStr,
      name: 'previous'
    }
  };
}

function buildExpectedDatesFromRange(startDateStr, endDateStr) {
  const dates = [];
  const start = parseLocalDate(startDateStr);
  const end = parseLocalDate(endDateStr);
  if (!start || !end) return dates;

  const cur = new Date(start);
  let guard = 0;
  while (cur <= end && guard < 370) {
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const day = String(cur.getDate()).padStart(2, '0');
    dates.push(`${y}${m}${day}`);
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return dates;
}

function calcGrowth(currentVal, prevVal) {
  if (!prevVal || prevVal === 0) {
    return currentVal > 0 ? 100 : 0;
  }
  return Number((((currentVal - prevVal) / prevVal) * 100).toFixed(1));
}

async function fetchPropertyData(accessToken, prop, rangeSpec) {
  const { propertyId, displayName, accountName } = prop;
  const ranges = rangeSpec;

  const batchBody = {
    requests: [
      // 0: Totals (current vs previous period)
      {
        dateRanges: [ranges.current, ranges.previous],
        metrics: [
          { name: 'activeUsers' },
          { name: 'newUsers' },
          { name: 'sessions' },
          { name: 'screenPageViews' },
          { name: 'engagementRate' },
          { name: 'averageSessionDuration' }
        ]
      },
      // 1: Daily Trend for current period
      {
        dateRanges: [ranges.current],
        dimensions: [{ name: 'date' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'sessions' },
          { name: 'screenPageViews' }
        ],
        orderBys: [{ dimension: { dimensionName: 'date' }, desc: false }]
      },
      // 2: Top Countries
      {
        dateRanges: [ranges.current],
        dimensions: [{ name: 'country' }, { name: 'countryId' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'sessions' }
        ],
        orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
        limit: 10
      },
      // 3: Traffic Channels
      {
        dateRanges: [ranges.current],
        dimensions: [{ name: 'sessionDefaultChannelGroup' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'sessions' }
        ],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 8
      },
      // 4: Top Pages
      {
        dateRanges: [ranges.current],
        dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'screenPageViews' }
        ],
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 10
      }
    ]
  };

  const batchUrl = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:batchRunReports`;
  const realtimeUrl = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runRealtimeReport`;

  const [batchRes, realtimeRes] = await Promise.all([
    fetch(batchUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(batchBody)
    }),
    fetch(realtimeUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        metrics: [{ name: 'activeUsers' }]
      })
    }).catch(() => null)
  ]);

  const batchData = await batchRes.json();
  if (!batchRes.ok) {
    const errMsg = batchData.error?.message || `Property ${propertyId} 查詢失敗`;
    return {
      propertyId,
      displayName,
      accountName,
      error: errMsg,
      realtimeUsers: 0,
      summary: {
        activeUsers: 0,
        newUsers: 0,
        sessions: 0,
        pageViews: 0,
        engagementRate: 0,
        avgSessionDuration: 0,
        activeUsersGrowth: 0,
        sessionsGrowth: 0,
        pageViewsGrowth: 0
      },
      dailyTrend: [],
      countries: [],
      channels: [],
      topPages: []
    };
  }

  let realtimeUsers = 0;
  if (realtimeRes && realtimeRes.ok) {
    try {
      const rtData = await realtimeRes.json();
      realtimeUsers = Number(rtData.rows?.[0]?.metricValues?.[0]?.value || 0);
    } catch (e) {
      realtimeUsers = 0;
    }
  }

  const reports = batchData.reports || [];

  // Parse Report 0: Totals
  const totalsReport = reports[0] || {};
  let currentMetrics = [0, 0, 0, 0, 0, 0];
  let prevMetrics = [0, 0, 0, 0, 0, 0];

  for (const row of totalsReport.rows || []) {
    const rangeName = row.dimensionValues?.[0]?.value;
    const vals = (row.metricValues || []).map(v => Number(v.value || 0));
    if (rangeName === 'current' || rangeName === 'date_range_0') {
      currentMetrics = vals;
    } else if (rangeName === 'previous' || rangeName === 'date_range_1') {
      prevMetrics = vals;
    }
  }
  // If only 1 row returned without dimensionValues when 2 dateRanges used, GA4 puts dateRange in dimensionValues
  if ((totalsReport.rows || []).length === 2 && !totalsReport.rows[0].dimensionValues?.length) {
    currentMetrics = (totalsReport.rows[0].metricValues || []).map(v => Number(v.value || 0));
    prevMetrics = (totalsReport.rows[1].metricValues || []).map(v => Number(v.value || 0));
  } else if ((totalsReport.rows || []).length === 1 && !totalsReport.rows[0].dimensionValues?.length) {
    currentMetrics = (totalsReport.rows[0].metricValues || []).map(v => Number(v.value || 0));
  }

  const activeUsers = currentMetrics[0] || 0;
  const newUsers = currentMetrics[1] || 0;
  const sessions = currentMetrics[2] || 0;
  const pageViews = currentMetrics[3] || 0;
  const engagementRate = Number(((currentMetrics[4] || 0) * 100).toFixed(1));
  const avgSessionDuration = Math.round(currentMetrics[5] || 0);

  const prevActiveUsers = prevMetrics[0] || 0;
  const prevSessions = prevMetrics[2] || 0;
  const prevPageViews = prevMetrics[3] || 0;

  // Parse Report 1: Daily Trend (fill missing days with 0)
  const trendReport = reports[1] || {};
  const trendMap = new Map();
  for (const row of trendReport.rows || []) {
    const rawDate = row.dimensionValues?.[0]?.value; // YYYYMMDD
    if (rawDate) {
      trendMap.set(rawDate, {
        activeUsers: Number(row.metricValues?.[0]?.value || 0),
        sessions: Number(row.metricValues?.[1]?.value || 0),
        pageViews: Number(row.metricValues?.[2]?.value || 0)
      });
    }
  }

  const expectedDates = buildExpectedDatesFromRange(ranges.startDate, ranges.endDate);
  const dailyTrend = expectedDates.map(raw => {
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
    const item = trendMap.get(raw) || { activeUsers: 0, sessions: 0, pageViews: 0 };
    return {
      date: formatted,
      shortDate: `${raw.slice(4, 6)}/${raw.slice(6, 8)}`,
      ...item
    };
  });

  // Parse Report 2: Countries
  const countryReport = reports[2] || {};
  const rawCountries = (countryReport.rows || []).map(row => ({
    country: row.dimensionValues?.[0]?.value || '(not set)',
    countryCode: row.dimensionValues?.[1]?.value || 'UN',
    activeUsers: Number(row.metricValues?.[0]?.value || 0),
    sessions: Number(row.metricValues?.[1]?.value || 0)
  }));
  const totalCountryUsers = rawCountries.reduce((acc, c) => acc + c.activeUsers, 0) || activeUsers || 1;
  const countries = rawCountries.map(c => ({
    ...c,
    share: Number(((c.activeUsers / totalCountryUsers) * 100).toFixed(1))
  }));

  // Parse Report 3: Channels
  const channelReport = reports[3] || {};
  const rawChannels = (channelReport.rows || []).map(row => ({
    channel: row.dimensionValues?.[0]?.value || 'Unassigned',
    activeUsers: Number(row.metricValues?.[0]?.value || 0),
    sessions: Number(row.metricValues?.[1]?.value || 0)
  }));
  const totalChannelSessions = rawChannels.reduce((acc, c) => acc + c.sessions, 0) || sessions || 1;
  const channels = rawChannels.map(c => ({
    ...c,
    share: Number(((c.sessions / totalChannelSessions) * 100).toFixed(1))
  }));

  // Parse Report 4: Top Pages
  const pagesReport = reports[4] || {};
  const topPages = (pagesReport.rows || []).map(row => ({
    path: row.dimensionValues?.[0]?.value || '/',
    title: row.dimensionValues?.[1]?.value || '(無標題)',
    activeUsers: Number(row.metricValues?.[0]?.value || 0),
    pageViews: Number(row.metricValues?.[1]?.value || 0)
  }));

  return {
    propertyId,
    displayName,
    accountName,
    realtimeUsers,
    summary: {
      activeUsers,
      newUsers,
      sessions,
      pageViews,
      engagementRate,
      avgSessionDuration,
      prevActiveUsers,
      prevSessions,
      prevPageViews,
      activeUsersGrowth: calcGrowth(activeUsers, prevActiveUsers),
      sessionsGrowth: calcGrowth(sessions, prevSessions),
      pageViewsGrowth: calcGrowth(pageViews, prevPageViews)
    },
    dailyTrend,
    countries,
    channels,
    topPages
  };
}

/**
 * Fetch all properties with concurrency limit
 */
async function fetchAllPropertiesDashboard(accessToken, rangeOptions = {}, concurrency = 6) {
  const rangeSpec = typeof rangeOptions === 'number'
    ? resolveRangeSpec({ days: rangeOptions })
    : resolveRangeSpec(rangeOptions);

  const properties = await listGA4Properties(accessToken);

  const results = [];
  for (let i = 0; i < properties.length; i += concurrency) {
    const batch = properties.slice(i, i + concurrency);
    const batchRes = await Promise.all(
      batch.map(prop => fetchPropertyData(accessToken, prop, rangeSpec))
    );
    results.push(...batchRes);
  }

  // Sort by activeUsers descending by default
  results.sort((a, b) => (b.summary?.activeUsers || 0) - (a.summary?.activeUsers || 0));

  const payload = {
    mode: 'live',
    days: rangeSpec.days,
    isCustomRange: rangeSpec.isCustom,
    startDate: rangeSpec.startDate,
    endDate: rangeSpec.endDate,
    prevStartDate: rangeSpec.prevStartDate,
    prevEndDate: rangeSpec.prevEndDate,
    updatedAt: new Date().toISOString(),
    totalSites: results.length,
    sites: results
  };

  saveCachedDashboard(rangeSpec.cacheKey, payload);
  return payload;
}

module.exports = {
  resolveRangeSpec,
  loadCachedDashboard,
  saveCachedDashboard,
  clearAllCache,
  listGA4Properties,
  fetchAllPropertiesDashboard
};
