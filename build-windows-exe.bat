@echo off
title Build FuelLog-India.exe
cd /d "%~dp0"

echo ==========================================
echo   Building Standalone FuelLog-India.exe
echo   (Includes Payments ^& Print by Date - v9)
echo ==========================================

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python 3 is required to build the .exe.
    pause
    exit /b 1
)

python -m pip install --upgrade pyinstaller
python -m PyInstaller --clean --noconfirm --onefile --name "FuelLog-India" ^
    --add-data "index.html;." ^
    --add-data "styles.css;." ^
    --add-data "app.js;." ^
    server.py

echo.
echo Done! Your Windows executable is here:
echo   %~dp0dist\FuelLog-India.exe
echo.
echo Note: data.json will be saved next to FuelLog-India.exe automatically.
pause
