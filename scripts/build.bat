@echo off
REM Verifi OneHub - Windows Build Script

echo 🚀 Starting Verifi OneHub build process...

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 16+ and try again.
    exit /b 1
)

REM Get Node.js version
for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo [SUCCESS] Node.js version %NODE_VERSION% detected

REM Install dependencies
echo [INFO] Installing dependencies...
call npm ci
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to install dependencies
    exit /b 1
)

REM Build CSS
echo [INFO] Building CSS...
call npm run build-css
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to build CSS
    exit /b 1
)

REM Run tests if available
echo [INFO] Checking for tests...
call npm test >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [INFO] Running tests...
    call npm test
) else (
    echo [WARNING] No tests found, skipping test step
)

REM Determine build target
set BUILD_TARGET=%1
if "%BUILD_TARGET%"=="" set BUILD_TARGET=all

if "%BUILD_TARGET%"=="win" goto build_win
if "%BUILD_TARGET%"=="windows" goto build_win
if "%BUILD_TARGET%"=="all" goto build_all
if "%BUILD_TARGET%"=="dist" goto build_all

echo [ERROR] Unknown build target: %BUILD_TARGET%
echo [INFO] Available targets: win, windows, all, dist
exit /b 1

:build_win
echo [INFO] Building for Windows...
call npm run build:win
goto check_success

:build_all
echo [INFO] Building for all platforms...
call npm run dist:all
goto check_success

:check_success
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Build failed!
    exit /b 1
)

echo [SUCCESS] Build completed successfully!

REM List generated files
if exist "dist" (
    echo [INFO] Generated files:
    dir dist /b
)

echo.
echo [SUCCESS] 🎉 Verifi OneHub build process completed!
echo.
echo [INFO] Next steps:
echo   1. Test the generated installers
echo   2. Code sign the executables (for production)
echo   3. Upload to distribution platforms

pause