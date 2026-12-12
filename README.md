# GA-Watcher — Multi-Site Google Analytics (GA4) Dashboard

**English** | [繁體中文](README.zh-TW.md)

A **zero-dependency, self-hosted local web dashboard** for monitoring traffic across multiple Google Analytics (GA4) properties at a glance. Sign in once with your Google account (OAuth 2.0) to automatically discover all accessible GA4 accounts and properties, and fetch traffic trends, realtime active users, visitor countries, acquisition channels, and top pages in parallel.

![GA-Watcher Dashboard Preview](docs/screenshot-en.png)

---

## Features

- **Parallel Multi-Property Fetching**: Uses the Google Analytics Admin API (`accountSummaries`) to auto-discover all accessible GA4 properties and fetches reports in parallel via the GA4 Data API (`batchRunReports` & `runRealtimeReport`).
- **Global KPI Overview & Grid / Table Views**:
  - Aggregates total tracked properties, realtime active users, active users, sessions, page views, period-over-period growth (%), and top 5 visitor countries across all visible sites.
  - Switch between **Card Grid View** (with daily SVG sparklines and country bars) and **Compact Table View**.
- **Flexible Date Ranges & Automatic Period Comparison**:
  - Quick presets for **Last 7 / 14 / 30 / 90 days**, plus **Custom Start/End Date Range** with automatic comparison against the immediately preceding equivalent period.
- **Single-Property Deep Dive**: Click any property card to inspect the full daily trend chart (Active Users / Sessions / Page Views), Top 10 Countries, Acquisition Channels, and Top 10 Pages.
- **Account & Property Visibility Management**: Temporarily hide inactive accounts or individual properties without deleting anything in GA4. Hidden items are excluded from KPI totals and saved locally in `data/settings.json` so they can be restored anytime.
- **Smart Local Caching with Auto-Expiration**:
  - Cached locally in `data/cache_*.json` for instant loads.
  - Relative ranges (and custom ranges including today) automatically expire after **1 hour** or across midnight; completed historical ranges cache for **24 hours**. Click **Refresh** anytime to force a live sync.
- **First-Run Setup Wizard & Bilingual UI (EN / 繁體中文)**:
  - Automatically guides you through entering your OAuth Client ID and Client Secret on first run and generates `data/client_secret.json` for you.
  - Built-in one-click **English / Traditional Chinese** language toggle and **Dark / Light Mode** switch in the top bar.

---

## Requirements

- **Node.js >= 18.0.0** (uses built-in `http` and `fetch` — **no `npm install` required**)

---

## Quick Start

### Windows (One-Click)
Double-click `start.bat` in the project directory. It starts the local server and opens your browser to:
```
http://localhost:3456
```

### Command Line (Windows / macOS / Linux)
```bash
npm start
# or
node server.js
```

> **Tip**: Before connecting a Google account, GA-Watcher displays 12 simulated properties in Demo Mode so you can explore the interface immediately. You can also preview Demo Mode anytime via `http://localhost:3456/?demo=1&lang=en`.

---

## First-Time Google Analytics (GA4) Setup

Everything uses Google's free official APIs and takes about 3 minutes:

### Step 1: Enable Two Free APIs in Google Cloud
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services → Library**, then search and **Enable**:
   - **Google Analytics Admin API** (discovers your GA4 accounts & properties)
   - **Google Analytics Data API** (fetches traffic, trends, and country reports)

### Step 2: Configure the OAuth Consent Screen (No Verification Needed)
1. Go to **Google Auth Platform → Audience** (or **OAuth consent screen**).
2. Choose **External**, fill in an app name and contact email.
3. Keep the publishing status as **Testing** and add your own Gmail address under **Test users**.
   > You do **not** need to submit the app for Google public verification — adding yourself as a Test User lets you sign in immediately.

### Step 3: Create an OAuth 2.0 Client ID
1. Go to **APIs & Services → Credentials** → **Create Credentials** → **OAuth client ID**.
2. Application type: **Web application**.
3. Under **Authorized redirect URIs**, add:
   ```
   http://localhost:3456/auth/callback
   ```
4. Click **Create** and note your **Client ID** and **Client Secret**.

### Step 4: Enter Credentials in the Setup Wizard & Sign In
1. Start GA-Watcher and open `http://localhost:3456` (the setup wizard opens automatically on first run, or click **🔑 Connect Google** in the top-right).
2. Paste your **Client ID** and **Client Secret** into the Step 3 form and click **Save & Generate client_secret.json** (or switch tabs to upload the downloaded JSON file directly).
3. Click **🚀 Sign in with Google**.
4. If Google shows *"Google hasn't verified this app"*, click **Advanced** → **Go to ... (unsafe)** (safe because it is your own local Google Cloud client).
5. **Important**: On the permission consent screen, make sure to check **☑️ See and download your Google Analytics data**, then click **Continue**.

---

## Project Structure

```text
ga-watcher/
├── server.js               # Zero-dependency Node.js HTTP server & API routes (default port 3456)
├── start.bat               # Windows one-click launcher
├── package.json            # Project metadata & scripts
├── src/
│   ├── googleAuth.js       # OAuth 2.0 flow, token refresh & client_secret.json generator
│   ├── gaClient.js         # Parallel GA4 Admin/Data API client & cache TTL logic
│   ├── settingsStore.js    # Account & property visibility preferences store
│   └── mockData.js         # 12-property bilingual demo dataset
├── public/
│   ├── index.html          # Dashboard UI & setup / visibility modals
│   ├── styles.css          # Dark theme styles
│   ├── i18n.js             # English & Traditional Chinese translations
│   ├── app.js              # Frontend state, interactions & SVG charts
│   └── privacy.html        # Sample privacy policy page
├── docs/
│   ├── screenshot-en.png   # English UI preview screenshot
│   └── screenshot.png      # Traditional Chinese UI preview screenshot
└── data/                   # Auto-generated at runtime (ignored by git)
    ├── client_secret.json  # OAuth client credentials
    ├── tokens.json         # Google OAuth tokens (includes refresh_token)
    ├── settings.json       # Hidden accounts & properties
    └── cache_*.json        # Cached dashboard data per date range
```

---

## FAQ

### Q1: Can I change the default port (3456)?
Yes, pass the `PORT` environment variable when starting the server:
```bash
# macOS / Linux
PORT=4567 node server.js

# Windows PowerShell
$env:PORT=4567; node server.js
```
If you change the port, remember to add `http://localhost:4567/auth/callback` to **Authorized redirect URIs** in Google Cloud Console.

### Q2: Why does it say "Missing Google Analytics Read Permission" after sign-in?
Google's OAuth screen leaves the Analytics permission checkbox **unchecked by default**. Click **Re-authorize** and make sure to check **"See and download your Google Analytics data"** before clicking Continue.

### Q3: A newly added GA4 account or property isn't showing up?
- Click **↻ Refresh** in the top-right to fetch the latest property list from Google.
- Make sure your signed-in Google account has at least **Viewer** access to that account/property, and that the GA4 account contains at least one GA4 property.

### Q4: How do I hide inactive websites without deleting them in GA4?
Click **👁️ Visibility** in the toolbar and uncheck the inactive account or individual property. You can re-check it anytime if the website comes back online.

---

## License

Released under the [MIT License](LICENSE).
