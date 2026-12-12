@echo off
title klases-darbs-12-12-26
cd /d "%~dp0"

if not exist .env.local (
  echo File .env.local with the database connection ^(DATABASE_URL^) was not found.
  echo Without it the site cannot reach the database when run locally.
  echo.
  echo Online version: https://klases-darbs-12-12-26.vercel.app
  choice /c YN /m "Open the online version"
  if not errorlevel 2 start "" https://klases-darbs-12-12-26.vercel.app
  exit /b 0
)

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org and run this file again.
  start "" https://nodejs.org
  pause
  exit /b 1
)

if not exist node_modules (
  echo First run: installing dependencies, this can take a few minutes...
  call npm install
  if errorlevel 1 (
    echo Installing dependencies failed.
    pause
    exit /b 1
  )
)

echo.
echo Starting the site: http://localhost:3000
echo To stop it, close this window or press Ctrl+C.
echo.
start "" /min cmd /c "timeout /t 6 /nobreak >nul && start http://localhost:3000"
call npm run dev
pause
