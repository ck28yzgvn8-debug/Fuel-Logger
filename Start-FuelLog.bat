@echo off
title FuelLog India Server
cd /d "%~dp0"

echo ==========================================
echo   Starting FuelLog India (CG Edition)
echo ==========================================

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python 3 is not installed or not in PATH.
    echo Download it from https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during install.
    pause
    exit /b 1
)

set OPEN_BROWSER=1
echo Opening http://localhost:8000 in your browser...
echo To open on phones on the same Wi-Fi, run "ipconfig" and use the IPv4 address:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do echo   http://%%a:8000
echo.
python server.py
pause
