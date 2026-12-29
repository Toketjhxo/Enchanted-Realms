@echo off
cd /d "%~dp0"
set "NODE_EXE=node"
where node >nul 2>nul
if errorlevel 1 (
  if exist "%ProgramFiles%\nodejs\node.exe" (
    set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
  ) else (
    echo Install Node.js 22.18 or newer.
    pause
    exit /b 1
  )
)
if not exist "dist\index.html" (
  echo Build missing. Run npm ci and npm run build.
  pause
  exit /b 1
)
set "PORT=4173"
"%NODE_EXE%" -e "fetch('http://127.0.0.1:4173').then(r=>r.text()).then(t=>process.exit(t.includes('Moonweaver')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:4173"
  exit /b 0
)
start "" /b "%NODE_EXE%" -e "setTimeout(()=>require('child_process').execFile('explorer.exe',['http://127.0.0.1:4173']),900)"
"%NODE_EXE%" serve.mjs
pause


