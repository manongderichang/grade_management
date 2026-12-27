@echo off
call "%~dp0start-backend.bat"
ping -n 4 127.0.0.1 >nul
call "%~dp0start-nginx.bat"
