const EN_MOCK_LABELS = {
  '410928301': { name: 'Main Brand Website', account: 'Core Websites' },
  '410928302': { name: 'Global E-Commerce Store', account: 'E-Commerce' },
  '410928303': { name: 'Tech & Engineering Blog', account: 'Media & Content' },
  '410928304': { name: 'Japan Regional Portal', account: 'Regional Sites' },
  '410928305': { name: 'Cloud SaaS App Portal', account: 'Core Websites' },
  '410928306': { name: 'Lifestyle Magazine', account: 'Media & Content' },
  '410928307': { name: 'Southeast Asia Hub', account: 'Regional Sites' },
  '410928308': { name: 'Enterprise B2B Solutions', account: 'Core Websites' },
  '410928309': { name: 'Online Learning Academy', account: 'E-Commerce' },
  '410928310': { name: 'Help Center & Docs', account: 'Core Websites' },
  '410928311': { name: 'Seasonal Campaign Landing', account: 'E-Commerce' },
  '410928312': { name: 'Developer Community Forum', account: 'Media & Content' }
};

function buildMockDashboard(rangeInput = 7, lang = 'zh') {
  const isEn = lang === 'en';
  const days = typeof rangeInput === 'object' ? (rangeInput.days || 7) : Number(rangeInput) || 7;
  const endRef = (typeof rangeInput === 'object' && rangeInput.endDate)
    ? new Date(rangeInput.endDate + 'T00:00:00')
    : new Date();
  const mockSitesSpec = [
    {
      propertyId: '410928301',
      displayName: '主品牌官方網站 (Main Brand)',
      accountName: '核心業務網站群',
      baseUsers: 3450,
      growth: 18.4,
      realtime: 42,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.62 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.14 },
        { country: 'United States', countryCode: 'US', ratio: 0.09 },
        { country: 'Japan', countryCode: 'JP', ratio: 0.08 },
        { country: 'Singapore', countryCode: 'SG', ratio: 0.04 },
        { country: 'Malaysia', countryCode: 'MY', ratio: 0.03 }
      ],
      trendShape: 'upward'
    },
    {
      propertyId: '410928302',
      displayName: '跨境電商旗艦店 (Global Store)',
      accountName: '電商事業部',
      baseUsers: 2890,
      growth: 31.2,
      realtime: 38,
      countries: [
        { country: 'United States', countryCode: 'US', ratio: 0.38 },
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.25 },
        { country: 'Japan', countryCode: 'JP', ratio: 0.16 },
        { country: 'Canada', countryCode: 'CA', ratio: 0.11 },
        { country: 'United Kingdom', countryCode: 'GB', ratio: 0.06 },
        { country: 'Australia', countryCode: 'AU', ratio: 0.04 }
      ],
      trendShape: 'spike'
    },
    {
      propertyId: '410928303',
      displayName: '科技專欄部落格 (Tech Blog)',
      accountName: '內容媒體群',
      baseUsers: 2150,
      growth: 9.6,
      realtime: 24,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.71 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.12 },
        { country: 'Malaysia', countryCode: 'MY', ratio: 0.08 },
        { country: 'United States', countryCode: 'US', ratio: 0.05 },
        { country: 'Singapore', countryCode: 'SG', ratio: 0.04 }
      ],
      trendShape: 'steady'
    },
    {
      propertyId: '410928304',
      displayName: '日本市場形象站 (JP Portal)',
      accountName: '海外分站群',
      baseUsers: 1620,
      growth: 45.8,
      realtime: 19,
      countries: [
        { country: 'Japan', countryCode: 'JP', ratio: 0.84 },
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.09 },
        { country: 'United States', countryCode: 'US', ratio: 0.04 },
        { country: 'South Korea', countryCode: 'KR', ratio: 0.03 }
      ],
      trendShape: 'upward'
    },
    {
      propertyId: '410928305',
      displayName: 'SaaS 雲端工具平台 (App Portal)',
      accountName: '核心業務網站群',
      baseUsers: 1480,
      growth: -6.3,
      realtime: 27,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.48 },
        { country: 'Singapore', countryCode: 'SG', ratio: 0.18 },
        { country: 'United States', countryCode: 'US', ratio: 0.15 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.11 },
        { country: 'India', countryCode: 'IN', ratio: 0.08 }
      ],
      trendShape: 'dip'
    },
    {
      propertyId: '410928306',
      displayName: '生活風格指南 (Lifestyle Mag)',
      accountName: '內容媒體群',
      baseUsers: 1190,
      growth: 14.1,
      realtime: 15,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.78 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.11 },
        { country: 'Macau', countryCode: 'MO', ratio: 0.05 },
        { country: 'Malaysia', countryCode: 'MY', ratio: 0.06 }
      ],
      trendShape: 'wave'
    },
    {
      propertyId: '410928307',
      displayName: '東南亞推廣站 (SEA Hub)',
      accountName: '海外分站群',
      baseUsers: 960,
      growth: 22.7,
      realtime: 12,
      countries: [
        { country: 'Singapore', countryCode: 'SG', ratio: 0.36 },
        { country: 'Malaysia', countryCode: 'MY', ratio: 0.32 },
        { country: 'Vietnam', countryCode: 'VN', ratio: 0.14 },
        { country: 'Thailand', countryCode: 'TH', ratio: 0.11 },
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.07 }
      ],
      trendShape: 'upward'
    },
    {
      propertyId: '410928308',
      displayName: '企業B2B解決方案 (Enterprise B2B)',
      accountName: '核心業務網站群',
      baseUsers: 780,
      growth: -12.4,
      realtime: 8,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.56 },
        { country: 'United States', countryCode: 'US', ratio: 0.21 },
        { country: 'Germany', countryCode: 'DE', ratio: 0.10 },
        { country: 'Japan', countryCode: 'JP', ratio: 0.08 },
        { country: 'Netherlands', countryCode: 'NL', ratio: 0.05 }
      ],
      trendShape: 'dip'
    },
    {
      propertyId: '410928309',
      displayName: '線上課程學院 (Academy)',
      accountName: '電商事業部',
      baseUsers: 690,
      growth: 8.2,
      realtime: 11,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.68 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.16 },
        { country: 'Malaysia', countryCode: 'MY', ratio: 0.10 },
        { country: 'United States', countryCode: 'US', ratio: 0.06 }
      ],
      trendShape: 'steady'
    },
    {
      propertyId: '410928310',
      displayName: '客戶支援與文件中心 (Docs & Help)',
      accountName: '核心業務網站群',
      baseUsers: 540,
      growth: 3.5,
      realtime: 6,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.52 },
        { country: 'United States', countryCode: 'US', ratio: 0.22 },
        { country: 'Japan', countryCode: 'JP', ratio: 0.14 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.12 }
      ],
      trendShape: 'steady'
    },
    {
      propertyId: '410928311',
      displayName: '秋季新品活動頁 (Campaign Landing)',
      accountName: '電商事業部',
      baseUsers: 430,
      growth: 64.0,
      realtime: 9,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.82 },
        { country: 'Hong Kong', countryCode: 'HK', ratio: 0.11 },
        { country: 'Japan', countryCode: 'JP', ratio: 0.07 }
      ],
      trendShape: 'spike'
    },
    {
      propertyId: '410928312',
      displayName: '開發者社群論壇 (Dev Forum)',
      accountName: '內容媒體群',
      baseUsers: 310,
      growth: -4.1,
      realtime: 4,
      countries: [
        { country: 'Taiwan', countryCode: 'TW', ratio: 0.45 },
        { country: 'United States', countryCode: 'US', ratio: 0.28 },
        { country: 'India', countryCode: 'IN', ratio: 0.15 },
        { country: 'Singapore', countryCode: 'SG', ratio: 0.12 }
      ],
      trendShape: 'wave'
    }
  ];

  const now = endRef;
  const scale = days / 7;

  const sites = mockSitesSpec.map((spec, idx) => {
    const dailyTrend = [];
    let totalActiveUsers = 0;
    let totalSessions = 0;
    let totalPageViews = 0;

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');

      const progress = (days - 1 - i) / Math.max(1, days - 1);
      let factor = 1;
      if (spec.trendShape === 'upward') {
        factor = 0.72 + progress * 0.55 + Math.sin(i * 1.3 + idx) * 0.08;
      } else if (spec.trendShape === 'spike') {
        factor = 0.65 + (progress > 0.6 ? (progress - 0.6) * 1.9 : progress * 0.3) + Math.cos(i + idx) * 0.07;
      } else if (spec.trendShape === 'dip') {
        factor = 1.2 - progress * 0.38 + Math.sin(i * 1.1) * 0.07;
      } else if (spec.trendShape === 'wave') {
        factor = 0.85 + Math.sin(i * 0.9 + idx) * 0.25 + 0.1;
      } else {
        factor = 0.92 + Math.sin(i * 1.4 + idx) * 0.12;
      }

      const dayUsers = Math.max(12, Math.round((spec.baseUsers / 7) * factor));
      const daySessions = Math.round(dayUsers * (1.28 + (idx % 3) * 0.08));
      const dayViews = Math.round(daySessions * (2.15 + (idx % 4) * 0.22));

      totalActiveUsers += dayUsers;
      totalSessions += daySessions;
      totalPageViews += dayViews;

      dailyTrend.push({
        date: `${y}-${m}-${day}`,
        shortDate: `${m}/${day}`,
        activeUsers: dayUsers,
        sessions: daySessions,
        pageViews: dayViews
      });
    }

    const prevActiveUsers = Math.round(totalActiveUsers / (1 + spec.growth / 100));
    const prevSessions = Math.round(totalSessions / (1 + (spec.growth - 2.1) / 100));
    const prevPageViews = Math.round(totalPageViews / (1 + (spec.growth + 1.4) / 100));

    const countries = spec.countries.map(c => {
      const cUsers = Math.round(totalActiveUsers * c.ratio);
      return {
        country: c.country,
        countryCode: c.countryCode,
        activeUsers: cUsers,
        sessions: Math.round(cUsers * 1.3),
        share: Number((c.ratio * 100).toFixed(1))
      };
    });

    const channels = [
      { channel: 'Organic Search', share: 46.5, sessions: Math.round(totalSessions * 0.465), activeUsers: Math.round(totalActiveUsers * 0.45) },
      { channel: 'Direct', share: 24.2, sessions: Math.round(totalSessions * 0.242), activeUsers: Math.round(totalActiveUsers * 0.25) },
      { channel: 'Organic Social', share: 14.8, sessions: Math.round(totalSessions * 0.148), activeUsers: Math.round(totalActiveUsers * 0.15) },
      { channel: 'Referral', share: 9.3, sessions: Math.round(totalSessions * 0.093), activeUsers: Math.round(totalActiveUsers * 0.10) },
      { channel: 'Paid Search', share: 5.2, sessions: Math.round(totalSessions * 0.052), activeUsers: Math.round(totalActiveUsers * 0.05) }
    ];

    const enInfo = isEn ? EN_MOCK_LABELS[spec.propertyId] : null;
    const siteName = enInfo ? enInfo.name : spec.displayName;
    const accName = enInfo ? enInfo.account : spec.accountName;

    const topPages = isEn
      ? [
          { path: '/', title: `${siteName} - Home`, activeUsers: Math.round(totalActiveUsers * 0.42), pageViews: Math.round(totalPageViews * 0.34) },
          { path: '/products/featured', title: 'Featured Products & Services', activeUsers: Math.round(totalActiveUsers * 0.24), pageViews: Math.round(totalPageViews * 0.21) },
          { path: '/blog/2026-guide', title: '2026 Complete Guide & Trends', activeUsers: Math.round(totalActiveUsers * 0.18), pageViews: Math.round(totalPageViews * 0.16) },
          { path: '/pricing', title: 'Plans & Pricing', activeUsers: Math.round(totalActiveUsers * 0.12), pageViews: Math.round(totalPageViews * 0.11) },
          { path: '/about', title: 'About Us & Contact', activeUsers: Math.round(totalActiveUsers * 0.08), pageViews: Math.round(totalPageViews * 0.07) }
        ]
      : [
          { path: '/', title: `${siteName} - 首頁`, activeUsers: Math.round(totalActiveUsers * 0.42), pageViews: Math.round(totalPageViews * 0.34) },
          { path: '/products/featured', title: '熱門主打商品與服務總覽', activeUsers: Math.round(totalActiveUsers * 0.24), pageViews: Math.round(totalPageViews * 0.21) },
          { path: '/blog/2026-guide', title: '2026 年度完整實戰指南與趨勢解析', activeUsers: Math.round(totalActiveUsers * 0.18), pageViews: Math.round(totalPageViews * 0.16) },
          { path: '/pricing', title: '方案與價格比較', activeUsers: Math.round(totalActiveUsers * 0.12), pageViews: Math.round(totalPageViews * 0.11) },
          { path: '/about', title: '關於我們與聯絡資訊', activeUsers: Math.round(totalActiveUsers * 0.08), pageViews: Math.round(totalPageViews * 0.07) }
        ];

    return {
      propertyId: spec.propertyId,
      displayName: siteName,
      accountName: accName,
      realtimeUsers: spec.realtime,
      summary: {
        activeUsers: totalActiveUsers,
        newUsers: Math.round(totalActiveUsers * 0.74),
        sessions: totalSessions,
        pageViews: totalPageViews,
        engagementRate: Number((61.5 + (idx % 5) * 3.2).toFixed(1)),
        avgSessionDuration: 115 + (idx % 6) * 24,
        prevActiveUsers,
        prevSessions,
        prevPageViews,
        activeUsersGrowth: spec.growth,
        sessionsGrowth: Number((spec.growth - 1.8).toFixed(1)),
        pageViewsGrowth: Number((spec.growth + 2.3).toFixed(1))
      },
      dailyTrend,
      countries,
      channels,
      topPages
    };
  });

  return {
    mode: 'demo',
    days,
    isCustomRange: Boolean(typeof rangeInput === 'object' && rangeInput.isCustom),
    startDate: typeof rangeInput === 'object' ? rangeInput.startDate : undefined,
    endDate: typeof rangeInput === 'object' ? rangeInput.endDate : undefined,
    prevStartDate: typeof rangeInput === 'object' ? rangeInput.prevStartDate : undefined,
    prevEndDate: typeof rangeInput === 'object' ? rangeInput.prevEndDate : undefined,
    updatedAt: new Date().toISOString(),
    totalSites: sites.length,
    sites
  };
}

module.exports = { buildMockDashboard };
