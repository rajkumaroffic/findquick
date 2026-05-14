@echo off
title FindQuick Backend Server
echo ==========================================
echo  FindQuick Backend - Starting...
echo ==========================================
SET PATH=%PATH%;C:\Program Files\nodejs\
cd /d "%~dp0backend"
:restart
echo [%time%] Starting server...
"C:\Program Files\nodejs\node.exe" server.js
echo [%time%] Server crashed! Restarting in 3 seconds...
timeout /t 3 /nobreak >nul
goto restart
