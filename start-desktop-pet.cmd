@echo off
setlocal
cd /d "%~dp0"

set "PNPM_CMD="
for /f "delims=" %%P in ('where pnpm.cmd 2^>nul') do (
  if not defined PNPM_CMD set "PNPM_CMD=%%P"
)

if not defined PNPM_CMD (
  if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\pnpm.cmd" (
    set "PNPM_CMD=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\pnpm.cmd"
  )
)

if not defined PNPM_CMD (
  where corepack >nul 2>nul
  if not errorlevel 1 (
    set "PNPM_CMD=corepack pnpm"
  )
)

if not defined PNPM_CMD (
  echo pnpm was not found.
  echo Please install Node.js with Corepack, or install pnpm first.
  echo.
  pause
  exit /b 1
)

set "NEED_INSTALL=0"
if not exist "node_modules\.bin\tsc.cmd" set "NEED_INSTALL=1"
if not exist "node_modules\typescript\bin\tsc" set "NEED_INSTALL=1"
if not exist "node_modules\vite\bin\vite.js" set "NEED_INSTALL=1"
if not exist "node_modules\electron\dist\electron.exe" set "NEED_INSTALL=1"

if "%NEED_INSTALL%"=="1" (
  echo Project dependencies are missing or incomplete. Repairing dependencies...
  set "ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/"
  call %PNPM_CMD% install --frozen-lockfile
  if errorlevel 1 (
    echo.
    echo Setup failed. Retrying with a forced dependency repair...
    call %PNPM_CMD% install --force
    if errorlevel 1 (
      echo.
      echo Setup failed. Keep this window open and check the error above.
      pause
      exit /b 1
    )
  )

  if not exist "node_modules\typescript\bin\tsc" (
    echo.
    echo Dependency files are still incomplete. Running forced dependency repair...
    call %PNPM_CMD% install --force
    if errorlevel 1 (
      echo.
      echo Forced dependency repair failed. Keep this window open and check the error above.
      pause
      exit /b 1
    )
  )

  if not exist "node_modules\electron\dist\electron.exe" (
    echo.
    echo Electron files are still incomplete. Running forced dependency repair...
    call %PNPM_CMD% install --force
    if errorlevel 1 (
      echo.
      echo Forced dependency repair failed. Keep this window open and check the error above.
      pause
      exit /b 1
    )
  )

  if not exist "node_modules\typescript\bin\tsc" (
    echo.
    echo Dependencies are still incomplete. Rebuilding node_modules...
    if exist "node_modules" rmdir /s /q "node_modules"
    call %PNPM_CMD% install --frozen-lockfile
    if errorlevel 1 (
      echo.
      echo Rebuilding node_modules failed. Keep this window open and check the error above.
      pause
      exit /b 1
    )
  )

  if not exist "node_modules\electron\dist\electron.exe" (
    echo.
    echo Electron is still incomplete. Rebuilding node_modules...
    if exist "node_modules" rmdir /s /q "node_modules"
    call %PNPM_CMD% install --frozen-lockfile
    if errorlevel 1 (
      echo.
      echo Rebuilding node_modules failed. Keep this window open and check the error above.
      pause
      exit /b 1
    )
  )
)

if not exist "node_modules\typescript\bin\tsc" (
  echo.
  echo Dependency repair failed: TypeScript compiler is still missing.
  echo Please delete node_modules and run this shortcut again.
  pause
  exit /b 1
)

if not exist "node_modules\electron\dist\electron.exe" (
  echo.
  echo Dependency repair failed: Electron runtime is still missing.
  echo Please delete node_modules and run this shortcut again.
  pause
  exit /b 1
)

echo Building desktop pet...
call %PNPM_CMD% run build
if errorlevel 1 (
  echo.
  echo Build failed. Keep this window open and check the error above.
  pause
  exit /b 1
)

start "Desktop Pet" /D "%CD%" "%CD%\node_modules\electron\dist\electron.exe" "%CD%"
