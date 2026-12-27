@echo off
setlocal
cd /d "%~dp0grade-management"

if not exist "target\grade-management-1.0.0.jar" (
    echo Building backend with Maven...
    where mvn >nul 2>nul
    if errorlevel 1 (
        echo [ERROR] Maven was not found. Install Maven and use a JDK.
        pause
        exit /b 1
    )
    call mvn -q -DskipTests package
    if errorlevel 1 (
        echo [ERROR] Build failed. Make sure JAVA_HOME points to a JDK, not a JRE.
        pause
        exit /b 1
    )
)

echo Starting backend on http://127.0.0.1:8081 ...
start "Grade Management Backend" cmd /k "java -jar target\grade-management-1.0.0.jar"
endlocal
