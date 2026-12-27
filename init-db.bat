@echo off
setlocal
cd /d "%~dp0"

set "MYSQL_CMD="
if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" set "MYSQL_CMD=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
if not defined MYSQL_CMD if exist "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" set "MYSQL_CMD=C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
if not defined MYSQL_CMD if exist "D:\develop\mysql\bin\mysql.exe" set "MYSQL_CMD=D:\develop\mysql\bin\mysql.exe"
if not defined MYSQL_CMD (
    where mysql >nul 2>nul
    if not errorlevel 1 set "MYSQL_CMD=mysql"
)

if not defined MYSQL_CMD (
    echo [ERROR] mysql.exe was not found.
    echo Please add the MySQL bin directory to PATH or edit this script.
    pause
    exit /b 1
)

set "MYSQL_PWD=qwer1234"
echo Importing grade_management.sql ...
"%MYSQL_CMD%" -uroot --default-character-set=utf8mb4 < "grade_management.sql"
if errorlevel 1 (
    echo [ERROR] Import failed. Check that MySQL is running and the root password is qwer1234.
    pause
    exit /b 1
)

echo.
echo [OK] Database grade_management imported.
echo Demo accounts: admin / T1001 / 2023010101 (password 123456)
pause
endlocal
