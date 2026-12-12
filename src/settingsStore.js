const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');

const DEFAULT_SETTINGS = {
  hiddenAccounts: [],
  hiddenProperties: []
};

function loadSettings() {
  if (!fs.existsSync(SETTINGS_PATH)) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
    return {
      hiddenAccounts: Array.isArray(raw.hiddenAccounts) ? raw.hiddenAccounts.map(String) : [],
      hiddenProperties: Array.isArray(raw.hiddenProperties) ? raw.hiddenProperties.map(String) : []
    };
  } catch (err) {
    console.error('Failed to read settings.json:', err.message);
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(input = {}) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const clean = {
    hiddenAccounts: Array.isArray(input.hiddenAccounts)
      ? Array.from(new Set(input.hiddenAccounts.map(String)))
      : [],
    hiddenProperties: Array.isArray(input.hiddenProperties)
      ? Array.from(new Set(input.hiddenProperties.map(String)))
      : []
  };
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(clean, null, 2), 'utf8');
  return clean;
}

module.exports = {
  loadSettings,
  saveSettings
};
