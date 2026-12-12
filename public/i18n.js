(function () {
  const TRANSLATIONS = {
    zh: {
      pageTitle: 'GA-Watcher | 多網站 Google Analytics 流量戰情室',
      appTitle: 'GA-Watcher 流量戰情室',
      loading: '載入中...',
      days7: '近 7 天',
      days14: '近 14 天',
      days30: '近 30 天',
      days90: '近 90 天',
      applyRange: '套用區間',
      refreshData: '更新數據',
      connectGoogle: '連結 Google 帳號',
      accountSettings: '帳號與憑證設定',
      reauthGa4: '重新授權 GA4',
      summarySitesLabel: '管理網站總數 / 即時在線',
      onlineSuffix: '人在線',
      onlineShort: '在線',
      onlineDetailSuffix: '人即時在線',
      lastUpdated: '最後更新',
      summaryUsersLabel: '全站總活躍訪客 (Active Users)',
      summarySessionsLabel: '全站總工作階段 (Sessions)',
      summaryViewsLabel: '全站總瀏覽量 (Page Views)',
      vsPrevPeriod: '與前一相同天數週期相比',
      topCountriesGlobal: '全站訪客主要來源國家 Top 5',
      searchPlaceholder: '搜尋網站名稱、群組或 Property ID...',
      allAccounts: '所有帳戶群組',
      visibilityManage: '顯示管理',
      visibilityHiddenFmt: '顯示管理 (已隱藏 {n} 站)',
      sortLabel: '排序：',
      sortUsersDesc: '活躍訪客 (高 → 低)',
      sortGrowthDesc: '成長幅度 (高 → 低 🔥)',
      sortGrowthAsc: '衰退幅度 (低 → 高 📉)',
      sortViewsDesc: '總瀏覽量 (高 → 低)',
      sortRealtimeDesc: '即時在線人數 (高 → 低)',
      sortNameAsc: '網站名稱 (A → Z)',
      viewGrid: '網格',
      viewTable: '列表',
      loadingMsg: '正在平行抓取所有網站的 Google Analytics 數據...',
      thSite: '網站名稱 / Property ID',
      thAccount: '所屬帳戶',
      thRealtime: '即時在線',
      thUsers: '活躍訪客',
      thGrowth: '訪客漲跌',
      thSessions: '工作階段',
      thViews: '瀏覽量',
      thTrend: '近期趨勢',
      thCountries: '前三大來源國家',
      kpiUsers: '活躍訪客',
      kpiSessions: '工作階段',
      kpiViews: '總瀏覽量',
      dailyTrendTitle: '{range} 每日活躍訪客趨勢',
      topCountriesCard: '主要訪客來源國家',
      shareAndUsers: '佔比 / 人數',
      noCountryData: '尚無國家分布數據',
      noTrendData: '無趨勢資料',
      noDailyData: '無每日資料',
      noMatchingSites: '找不到符合篩選條件的網站',
      noData: '無資料',
      hideThisSite: '🙈 隱藏此站',
      dailyTrafficTrend: '每日流量趨勢',
      metricUsers: '活躍訪客',
      metricSessions: '工作階段',
      metricViews: '瀏覽量',
      modalCountriesTitle: '🌍 訪客來源國家 Top 10',
      modalChannelsTitle: '📣 流量獲取管道 (Channels)',
      modalPagesTitle: '📄 熱門瀏覽頁面 Top 10',
      detailUsersLabel: '活躍訪客 (Active Users)',
      detailNewUsersLabel: '新訪客數 (New Users)',
      detailSessionsLabel: '工作階段 (Sessions)',
      detailViewsLabel: '總瀏覽量 (Page Views)',
      detailEngagementLabel: '互動率 (Engagement Rate)',
      prevPeriodLabel: '前週期：',
      newUserShareFmt: '佔總訪客 {pct}%',
      avgDurationFmt: '平均停留：{dur}',
      usersUnit: '人',
      sessionsUnit: '工作階段',
      viewsUnit: '瀏覽',
      sitesUnit: '站',
      rangeLastDaysFmt: '近 {days} 天',
      rangeCustomFmt: '{start} ~ {end} ({days}天)',
      modeLivePill: '● GA4 已連線 ({n} 站)',
      modeDemoPill: '預覽展示模式 ({n} 站)',
      subtitleLive: '已連結帳號：{email} {cache}',
      cacheLabelHit: '（本地極速快取）',
      cacheLabelFresh: '（最新即時同步）',
      subtitleDemo: '目前顯示模擬網站流量數據 — 點擊右側按鈕連結你的真實 Google 帳號',
      noticeDemoHtml: '目前顯示為 <strong>預覽展示數據（12 個模擬網站）</strong>。點擊右上角「連結 Google 帳號」即可一鍵載入你名下所有真實 GA4 網站！',
      noticeConnectBtn: '立即設定真實 GA4',
      subtitleMissingScope: '帳號 {email} 授權時未勾選 Google Analytics 讀取權限',
      noticeMissingScopeHtml: '⚠️ <strong>缺少 Google Analytics 讀取權限！</strong> 剛剛在 Google 授權畫面中未勾選「<strong>查看及下載您的 Google Analytics (分析) 資料</strong>」核取方塊。請點擊右側按鈕重新授權並打勾 ✅！',
      noticeReauthBtn: '重新授權並勾選權限',
      subtitleApiError: 'GA4 API 呼叫錯誤：{err}',
      noticeApiErrorHtml: '⚠️ <strong>呼叫 GA4 API 時發生錯誤：</strong> {err}',
      noticeSettingsBtn: '查看設定 / 重新授權',
      authModalTitle: '🔑 連結 Google Analytics (OAuth 2.0)',
      authModalSub: '授權一次即可自動讀取你 Google 帳號下所有網站資源',
      step1Title: '在 Google Cloud 啟用兩個免費 API',
      step1Desc: '前往 <a href="https://console.cloud.google.com/apis/library" target="_blank" rel="noopener">Google Cloud API 程式庫</a>，搜尋並啟用：',
      step1Api1: '<strong>Google Analytics Admin API</strong>（自動抓取網站清單用）',
      step1Api2: '<strong>Google Analytics Data API</strong>（抓取流量與國家報表用）',
      step2Title: '建立 OAuth 用戶端 ID（網頁應用程式）',
      step2Desc: '前往 <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">憑證 (Credentials) 頁面</a> → 點擊「建立憑證」→「OAuth 用戶端 ID」：',
      step2Item1: '應用程式類型選擇「<strong>網頁應用程式 (Web application)</strong>」',
      step2Item2: '在「<strong>已授權的重新導向 URI</strong>」加入以下網址：',
      copyBtn: '複製',
      copiedBtn: '已複製！',
      step2Hint: '若 OAuth 同意畫面處於「測試中」，請記得將自己的 Gmail 加入「<strong>測試使用者 (Test Users)</strong>」（不需送交 Google 驗證）。',
      step3Title: '填寫憑證資訊（自動產生 client_secret.json）並登入',
      tabForm: '✏️ 填寫表單自動產生（推薦）',
      tabUpload: '📁 直接上傳 JSON 檔',
      labelClientId: '用戶端 ID (Client ID)',
      labelClientSecret: '用戶端密鑰 (Client Secret)',
      labelProjectId: 'Google Cloud 專案 ID (選填)',
      saveCredBtn: '💾 儲存並自動產生 client_secret.json',
      credFormHint: '自動儲存至 data/client_secret.json',
      selectFileBtn: '📁 選擇下載的 JSON 憑證檔',
      uploadHint: '系統會自動儲存至 data/client_secret.json',
      googleLoginBtn: '🚀 使用 Google 帳號登入授權',
      skipSetupBtn: '先看展示數據',
      switchToDemoBtn: '暫時切換預覽展示數據',
      switchToLiveBtn: '切換回真實 GA4 數據',
      logoutBtn: '登出並清除憑證快取',
      visModalTitle: '👁️ 帳戶與網站顯示管理',
      visModalSub: '取消勾選即可暫時隱藏已停用的帳戶或網站，未來啟用時隨時可重新打勾恢復（不會刪除 GA4 資料）',
      visSearchPlaceholder: '搜尋帳戶或網站名稱...',
      showAllBtn: '全部顯示',
      visSummaryFmt: '共 {total} 個網站：目前顯示 {visible} 站，已隱藏 {hidden} 站',
      visAccountHidden: '整個帳戶已隱藏',
      visAccountPartialFmt: '{shown}/{total} 顯示',
      visAccountShownFmt: '{total} 站顯示中',
      visNoMatch: '找不到符合搜尋條件的帳戶或網站',
      alertSelectDates: '請先選擇「開始日期」與「結束日期」',
      confirmLogout: '確定要登出並清除目前的 Google 授權憑證嗎？',
      durationFmt: '{m}分{s}秒',
      langSwitchLabel: 'EN'
    },
    en: {
      pageTitle: 'GA-Watcher | Multi-Site Google Analytics (GA4) Dashboard',
      appTitle: 'GA-Watcher Dashboard',
      loading: 'Loading...',
      days7: 'Last 7d',
      days14: 'Last 14d',
      days30: 'Last 30d',
      days90: 'Last 90d',
      applyRange: 'Apply',
      refreshData: 'Refresh',
      connectGoogle: 'Connect Google',
      accountSettings: 'Account & Credentials',
      reauthGa4: 'Re-authorize GA4',
      summarySitesLabel: 'Tracked Properties / Realtime',
      onlineSuffix: 'online',
      onlineShort: 'online',
      onlineDetailSuffix: 'active now',
      lastUpdated: 'Last updated',
      summaryUsersLabel: 'Total Active Users',
      summarySessionsLabel: 'Total Sessions',
      summaryViewsLabel: 'Total Page Views',
      vsPrevPeriod: 'vs. previous equivalent period',
      topCountriesGlobal: 'Top 5 Visitor Countries (All Sites)',
      searchPlaceholder: 'Search site name, account, or Property ID...',
      allAccounts: 'All Accounts',
      visibilityManage: 'Visibility',
      visibilityHiddenFmt: 'Visibility ({n} hidden)',
      sortLabel: 'Sort:',
      sortUsersDesc: 'Active Users (High → Low)',
      sortGrowthDesc: 'Growth Rate (High → Low 🔥)',
      sortGrowthAsc: 'Decline Rate (Low → High 📉)',
      sortViewsDesc: 'Page Views (High → Low)',
      sortRealtimeDesc: 'Realtime Users (High → Low)',
      sortNameAsc: 'Site Name (A → Z)',
      viewGrid: 'Grid',
      viewTable: 'Table',
      loadingMsg: 'Fetching Google Analytics data across properties in parallel...',
      thSite: 'Property / ID',
      thAccount: 'Account',
      thRealtime: 'Realtime',
      thUsers: 'Active Users',
      thGrowth: 'Change',
      thSessions: 'Sessions',
      thViews: 'Page Views',
      thTrend: 'Recent Trend',
      thCountries: 'Top 3 Countries',
      kpiUsers: 'Active Users',
      kpiSessions: 'Sessions',
      kpiViews: 'Page Views',
      dailyTrendTitle: '{range} Daily Active Users',
      topCountriesCard: 'Top Visitor Countries',
      shareAndUsers: 'Share / Users',
      noCountryData: 'No country data',
      noTrendData: 'No trend data',
      noDailyData: 'No daily data',
      noMatchingSites: 'No matching properties found',
      noData: 'No data',
      hideThisSite: '🙈 Hide Property',
      dailyTrafficTrend: 'Daily Traffic Trend',
      metricUsers: 'Active Users',
      metricSessions: 'Sessions',
      metricViews: 'Page Views',
      modalCountriesTitle: '🌍 Top 10 Countries',
      modalChannelsTitle: '📣 Acquisition Channels',
      modalPagesTitle: '📄 Top 10 Pages',
      detailUsersLabel: 'Active Users',
      detailNewUsersLabel: 'New Users',
      detailSessionsLabel: 'Sessions',
      detailViewsLabel: 'Page Views',
      detailEngagementLabel: 'Engagement Rate',
      prevPeriodLabel: 'Prev period: ',
      newUserShareFmt: '{pct}% of total users',
      avgDurationFmt: 'Avg. duration: {dur}',
      usersUnit: 'users',
      sessionsUnit: 'sessions',
      viewsUnit: 'views',
      sitesUnit: 'sites',
      rangeLastDaysFmt: 'Last {days}d',
      rangeCustomFmt: '{start} ~ {end} ({days}d)',
      modeLivePill: '● GA4 Connected ({n} sites)',
      modeDemoPill: 'Demo Mode ({n} sites)',
      subtitleLive: 'Connected: {email} {cache}',
      cacheLabelHit: '(Local Cache)',
      cacheLabelFresh: '(Freshly Synced)',
      subtitleDemo: 'Showing simulated traffic data — connect your Google account to load live GA4 properties',
      noticeDemoHtml: 'Currently viewing <strong>Demo Data (12 simulated sites)</strong>. Click "Connect Google" in the top-right to load all your live GA4 properties!',
      noticeConnectBtn: 'Connect Live GA4',
      subtitleMissingScope: 'Account {email} did not grant Google Analytics read permission',
      noticeMissingScopeHtml: '⚠️ <strong>Missing Google Analytics Read Permission!</strong> Please re-authorize and check the <strong>"See and download your Google Analytics data"</strong> checkbox ✅.',
      noticeReauthBtn: 'Re-authorize & Grant Access',
      subtitleApiError: 'GA4 API Error: {err}',
      noticeApiErrorHtml: '⚠️ <strong>GA4 API Error:</strong> {err}',
      noticeSettingsBtn: 'Settings / Re-authorize',
      authModalTitle: '🔑 Connect Google Analytics (OAuth 2.0)',
      authModalSub: 'Authorize once to automatically list and monitor all GA4 properties under your Google account',
      step1Title: 'Enable Two Free APIs in Google Cloud',
      step1Desc: 'Open <a href="https://console.cloud.google.com/apis/library" target="_blank" rel="noopener">Google Cloud API Library</a>, search and enable:',
      step1Api1: '<strong>Google Analytics Admin API</strong> (lists accounts & properties)',
      step1Api2: '<strong>Google Analytics Data API</strong> (fetches traffic & country reports)',
      step2Title: 'Create an OAuth 2.0 Client ID (Web application)',
      step2Desc: 'Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Credentials</a> → "Create Credentials" → "OAuth client ID":',
      step2Item1: 'Application type: <strong>Web application</strong>',
      step2Item2: 'Add this URL to <strong>Authorized redirect URIs</strong>:',
      copyBtn: 'Copy',
      copiedBtn: 'Copied!',
      step2Hint: 'If your OAuth consent screen is in "Testing" mode, add your Gmail under <strong>Test users</strong> (no Google app verification needed).',
      step3Title: 'Enter Credentials (auto-generates client_secret.json) & Sign In',
      tabForm: '✏️ Fill Form to Generate (Recommended)',
      tabUpload: '📁 Upload JSON File',
      labelClientId: 'Client ID',
      labelClientSecret: 'Client Secret',
      labelProjectId: 'Google Cloud Project ID (Optional)',
      saveCredBtn: '💾 Save & Generate client_secret.json',
      credFormHint: 'Saved locally to data/client_secret.json',
      selectFileBtn: '📁 Choose Downloaded JSON File',
      uploadHint: 'Automatically saved to data/client_secret.json',
      googleLoginBtn: '🚀 Sign in with Google',
      skipSetupBtn: 'Explore Demo Data First',
      switchToDemoBtn: 'Switch to Demo Data',
      switchToLiveBtn: 'Switch Back to Live GA4',
      logoutBtn: 'Sign Out & Clear Cache',
      visModalTitle: '👁️ Account & Property Visibility',
      visModalSub: 'Uncheck inactive accounts or properties to hide them from the dashboard. Re-check anytime to restore (never deletes GA4 data).',
      visSearchPlaceholder: 'Search account or property...',
      showAllBtn: 'Show All',
      visSummaryFmt: '{total} properties total: {visible} visible, {hidden} hidden',
      visAccountHidden: 'Account Hidden',
      visAccountPartialFmt: '{shown}/{total} visible',
      visAccountShownFmt: '{total} visible',
      visNoMatch: 'No matching accounts or properties',
      alertSelectDates: 'Please select both Start Date and End Date',
      confirmLogout: 'Sign out and clear local Google OAuth tokens?',
      durationFmt: '{m}m {s}s',
      langSwitchLabel: '中文'
    }
  };

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'en' || paramLang === 'zh') {
      return paramLang;
    }
    const saved = localStorage.getItem('ga_watcher_lang');
    if (saved === 'en' || saved === 'zh') {
      return saved;
    }
    const navLang = (navigator.language || '').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  }

  let currentLang = detectInitialLang();

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    localStorage.setItem('ga_watcher_lang', currentLang);
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-Hant';
    applyStaticTranslations();
  }

  function t(key, vars = {}) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.zh;
    let str = dict[key] !== undefined ? dict[key] : (TRANSLATIONS.zh[key] || key);
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
    return str;
  }

  function applyStaticTranslations() {
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      langBtn.textContent = t('langSwitchLabel');
    }
  }

  window.I18N = {
    getLang,
    setLang,
    t,
    applyStaticTranslations
  };
})();
