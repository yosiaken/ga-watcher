@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting GA-Watcher on http://localhost:3456 ...
start "" "http://localhost:3456"
node server.js
pause
