@echo off
REM build_exe.bat - Wrapper pour build_exe.ps1
REM Lance le script PowerShell avec ExecutionPolicy Bypass

set PROJECT_ROOT=%~dp0..
set DESKTOP_DIR=%~dp0
cd /d "%DESKTOP_DIR%"

echo ==========================================
echo Application Comptable - Build Desktop (bat)
echo ==========================================
echo.

REM Vérifier PowerShell
where powershell >nul 2>nul
if %errorlevel% neq 0 (
    echo ERREUR: PowerShell non trouve dans PATH
    exit /b 1
)

REM Lancer le script PowerShell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%DESKTOP_DIR%build_exe.ps1" %*

if %errorlevel% neq 0 (
    echo.
    echo ==========================================
    echo BUILD ECHOUE (code %errorlevel%)
    echo ==========================================
    exit /b %errorlevel%
)

echo.
echo ==========================================
echo BUILD REUSSI
echo ==========================================