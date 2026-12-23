@echo off
setlocal
title Journey
cd /d "%~dp0journey"
where.exe node.exe >nul 2>nul
if errorlevel 1 set "PATH=%ProgramFiles%\nodejs;%PATH%"
if exist "node_modules\vite\bin\vite.js" goto launch
if exist "..\node_modules\vite\bin\vite.js" goto launch
call npm.cmd ci
if errorlevel 1 goto failed

:launch
if exist ".runtime\node.exe" set "PATH=%CD%\.runtime;%PATH%"
if exist "node_modules\vite\bin\vite.js" (
    node "node_modules\vite\bin\vite.js" --port 5174 --strictPort --open
) else (
    call npm.cmd run dev -- --strictPort --open
)
if not errorlevel 1 exit /b 0

:failed
echo Journey could not start.
pause
exit /b 1
