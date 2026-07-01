@echo off
setlocal
cd /d "%~dp0"

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0create-desktop-shortcut.ps1"
if errorlevel 1 (
  echo.
  echo Failed to create desktop shortcut.
  pause
  exit /b 1
)

echo.
echo Done.
pause
