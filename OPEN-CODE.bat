@echo off
rem Opens the project code: VS Code if installed, otherwise Explorer + code map in browser.
cd /d "%~dp0"
start "" "%~dp0open-code.html"

where code >nul 2>nul
if not errorlevel 1 (
    start "" code "%~dp0."
    exit /b 0
)

set "VSCODE=%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe"
if exist "%VSCODE%" (
    start "" "%VSCODE%" "%~dp0."
    exit /b 0
)

set "VSCODE=%ProgramFiles%\Microsoft VS Code\Code.exe"
if exist "%VSCODE%" (
    start "" "%VSCODE%" "%~dp0."
    exit /b 0
)

start "" explorer "%~dp0."
exit /b 0
