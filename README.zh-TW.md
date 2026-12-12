# GA-Watcher — 多網站 Google Analytics (GA4) 流量戰情室

[English](README.md) | **繁體中文**

一個**零外部相依、本機執行**的多網站 GA4 流量總覽儀表板。只要登入一次你的 Google 帳號（OAuth 2.0），就會自動列出名下所有有權限的 GA4 帳戶與網站，並透過平行請求快速彙整近期流量趨勢、即時在線人數、訪客來源國家與熱門頁面。

![GA-Watcher 介面預覽](docs/screenshot.png)

---

## 核心功能

- **多網站平行抓取**：透過 Google Analytics Admin API 自動探索所有 GA4 資源，並以 Data API (`batchRunReports`) 平行拉取所有網站數據。
- **全站總覽 KPI 與卡片／列表視圖**：
  - 頂部彙整全站管理站數、即時在線人數、活躍訪客、工作階段、總瀏覽量、同期漲跌幅（%）與全站 Top 5 來源國家。
  - 支援 **卡片網格**（含每日趨勢 Sparkline 折線圖與國家佔比條）與 **緊湊列表** 切換。
- **彈性時間區間與自動同期比較**：
  - 內建 **近 7 / 14 / 30 / 90 天** 快速切換，並支援 **自訂起訖日期區間**，自動計算與前一相同天數週期的成長／衰退比例。
- **單站深度詳情**：點擊任一網站卡片可展開大圖趨勢（切換活躍訪客／工作階段／瀏覽量）、前 10 大來源國家、流量獲取管道（Channels）與熱門頁面 Top 10。
- **帳戶與網站顯示隱藏管理**：可依「整個 GA4 帳戶」或「單一網站」暫時隱藏已停用的網站，排除於統計之外，未來重新啟用時隨時可一鍵恢復（儲存於 `data/settings.json`，不影響 GA4 原始資料）。
- **本地快取與自動過期機制**：
  - 數據快取於 `data/cache_*.json`，平時開啟即秒開。
  - 相對區間／含今日區間超過 **1 小時**或**跨日**會自動重新同步；已結束的歷史區間快取 **24 小時**；隨時可點擊「↻ 更新數據」強制抓取最新資料。
- **首次執行引導精靈與中／英雙語介面**：
  - 尚未設定憑證時，打開網頁會自動跳出設定精靈，直接在網頁填寫 Client ID 與 Client Secret 即可自動產生 `data/client_secret.json`，免手動編輯 JSON。
  - 頂部工具列內建一鍵 **繁體中文 / English** 介面語言切換與 **深色 / 淺色模式（Dark / Light Mode）** 切換。

---

## 環境需求

- **Node.js >= 18.0.0**（使用內建 `http` 與 `fetch`，**不需要 `npm install`**）

---

## 快速啟動

### Windows（最簡單）
直接雙擊專案目錄中的 `start.bat`，會自動啟動伺服器並開啟瀏覽器前往：
```
http://localhost:3456
```

### 指令列啟動（Windows / macOS / Linux）
```bash
npm start
# 或直接執行
node server.js
```

> **提示**：未完成 Google 帳號授權前，儀表板會顯示內建的 12 站展示數據供預覽，首次執行時也會自動彈出設定精靈引導你完成連結。

---

## 首次連結 Google Analytics (GA4) 設定步驟

全程免費，大約 3 分鐘即可完成：

### 步驟 1：啟用兩個 Google Analytics API
1. 前往 [Google Cloud Console](https://console.cloud.google.com/) 建立或選擇一個專案。
2. 前往 **API 和服務 → 程式庫（API Library）**，分別搜尋並點擊「**啟用**」以下兩個 API：
   - **Google Analytics Admin API**（用於自動抓取帳戶與網站清單）
   - **Google Analytics Data API**（用於抓取流量、趨勢與國家報表）

### 步驟 2：設定 OAuth 同意畫面（免送審核）
1. 前往 **Google Auth Platform → 目標對象（Audience）**（或舊版「OAuth 同意畫面」）。
2. 使用者類型選 **外部（External）**，填寫應用程式名稱與聯絡信箱。
3. 保持在「**測試中（Testing）**」狀態，在下方的 **測試使用者（Test users）** 加入你自己的 Gmail 信箱。
   > 不需要送交 Google 公開驗證（Verification），加入測試使用者後即可立即供自己登入使用。

### 步驟 3：建立 OAuth 2.0 用戶端 ID
1. 前往 **API 和服務 → 憑證（Credentials）** → 點擊「**建立憑證**」→「**OAuth 用戶端 ID**」。
2. 應用程式類型選擇「**網頁應用程式（Web application）**」。
3. 在「**已授權的重新導向 URI（Authorized redirect URIs）**」新增：
   ```
   http://localhost:3456/auth/callback
   ```
4. 點擊「建立」，畫面會顯示你的 **用戶端 ID（Client ID）** 與 **用戶端密鑰（Client Secret）**。

### 步驟 4：在網頁精靈填寫並登入授權
1. 啟動 GA-Watcher 並打開 `http://localhost:3456`（首次執行會自動彈出設定視窗，或點右上角「**🔑 連結 Google 帳號**」）。
2. 在步驟 3 的表單貼上剛剛取得的 **Client ID** 與 **Client Secret**，點擊「**💾 儲存並自動產生 client_secret.json**」（也可切換分頁直接上傳下載的 JSON 檔）。
3. 點擊「**🚀 使用 Google 帳號登入授權**」。
4. 若 Google 顯示「這個應用程式未經 Google 驗證」，點擊左下角「**進階**」→「**前往...（不安全）**」。
5. **重要**：在權限勾選頁中，務必勾選 **「☑️ 查看及下載您的 Google Analytics (分析) 資料」**，再按「繼續」即大功告成！

---

## 專案結構

```text
ga-watcher/
├── server.js               # 零依賴 Node.js HTTP 伺服器與 API 路由（預設 Port 3456）
├── start.bat               # Windows 一鍵啟動腳本
├── package.json            # 專案基本資訊與啟動指令
├── src/
│   ├── googleAuth.js       # Google OAuth 2.0 授權、Token 自動續期與憑證生成
│   ├── gaClient.js         # GA4 Admin/Data API 平行查詢與快取過期控制
│   ├── settingsStore.js    # 帳戶／網站顯示與隱藏偏好設定存取
│   └── mockData.js         # 未授權時的 12 站雙語預覽展示數據
├── public/
│   ├── index.html          # 戰情室主介面與設定／顯示管理彈窗
│   ├── styles.css          # 深色主題樣式
│   ├── i18n.js             # 中／英雙語語系字典
│   ├── app.js              # 前端互動邏輯與 SVG 趨勢圖表
│   └── privacy.html        # 隱私權政策範本頁
├── docs/
│   ├── screenshot-en.png   # 英文介面預覽圖
│   └── screenshot.png      # 繁體中文介面預覽圖
└── data/                   # 執行後自動產生（已列於 .gitignore，不會進版控）
    ├── client_secret.json  # OAuth 用戶端憑證
    ├── tokens.json         # Google 登入權杖（含 refresh_token）
    ├── settings.json       # 隱藏帳戶／網站清單
    └── cache_*.json        # 各時間區間本地快取檔
```

---

## 常見問題 (FAQ)

### Q1：可以更換預設的 3456 Port 嗎？
可以，啟動時傳入 `PORT` 環境變數即可，例如：
```powershell
$env:PORT=4567; node server.js
```
若更換了 Port，請記得同步到 Google Cloud Console 的「已授權的重新導向 URI」新增 `http://localhost:4567/auth/callback`。

### Q2：登入後跳出「缺少 Google Analytics 讀取權限」怎麼辦？
Google OAuth 授權畫面預設**不會自動打勾** Analytics 讀取權限方塊。請點擊網頁上的「重新授權」，並在授權頁面手動勾選 **「查看及下載您的 Google Analytics (分析) 資料」** 後繼續。

### Q3：新加入的 GA4 帳戶或網站沒有顯示？
- 請點擊網頁右上角的 **「↻ 更新數據」** 強制向 Google API 重新抓取最新清單。
- 確認該新帳戶／資源已將你登入的 Google 帳號加入「檢視者（Viewer）」以上權限，且該帳戶底下至少有一個 GA4 資源（Property）。

### Q4：有些網站已經停用，想暫時隱藏但不想刪除？
點擊工具列的 **「👁️ 顯示管理」**，取消勾選停用的帳戶或單一網站即可隱藏；未來重新啟用時隨時可重新打勾恢復。

---

## License

本專案採用 [MIT License](LICENSE) 釋出。
