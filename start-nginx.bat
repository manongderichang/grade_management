@echo off
setlocal
set "NGINX_DIR=%~dp0nginx\nginx-1.18.0"

if not exist "%NGINX_DIR%\logs" mkdir "%NGINX_DIR%\logs"
if not exist "%NGINX_DIR%\temp" mkdir "%NGINX_DIR%\temp"

echo Starting Nginx on http://localhost:8080 ...
start "" /D "%NGINX_DIR%" "%NGINX_DIR%\nginx.exe"
ping -n 3 127.0.0.1 >nul
start "" "http://localhost:8080"
endlocal
