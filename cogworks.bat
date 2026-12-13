@echo off
setlocal
set "ROOT=%~dp0"
set "MANAGE=%ROOT%manage.ps1"

if "%~1"=="" goto :menu

set "ACTION=%~1"
shift
powershell -NoProfile -ExecutionPolicy Bypass -File "%MANAGE%" -Action %ACTION% %1 %2 %3 %4
exit /b %ERRORLEVEL%

:menu
cls
echo ==================================================
echo   CogWorks Server Launcher (Lore ^& Wield)
echo ==================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%MANAGE%" -Action status
echo.
echo   [1] Start / Restart CogWorks (http://127.0.0.1:8050)
echo   [2] Stop CogWorks Server
echo   [3] Status
echo   [4] Rebuild Frontend ^& Restart
echo   [5] Open CogWorks in Browser
echo   [Q] Quit
echo.
set /p "CHOICE=Select option: "

if /i "%CHOICE%"=="1" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%MANAGE%" -Action restart
    pause
    goto :menu
)
if /i "%CHOICE%"=="2" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%MANAGE%" -Action stop
    pause
    goto :menu
)
if /i "%CHOICE%"=="3" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%MANAGE%" -Action status
    pause
    goto :menu
)
if /i "%CHOICE%"=="4" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%MANAGE%" -Action rebuild
    pause
    goto :menu
)
if /i "%CHOICE%"=="5" (
    start "" "http://127.0.0.1:8050"
    goto :menu
)
if /i "%CHOICE%"=="Q" exit /b 0
goto :menu
