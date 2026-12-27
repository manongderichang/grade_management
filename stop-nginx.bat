@echo off
setlocal
cd /d "%~dp0nginx\nginx-1.18.0"
nginx.exe -s stop
echo Nginx stopped.
ping -n 3 127.0.0.1 >nul
endlocal
