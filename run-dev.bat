@echo off
setlocal
cd /d "%~dp0"

rem Local run WITHOUT PostgreSQL (dev profile, H2 database in .\data).
rem Java: local JDK 21 from .tools first, then JAVA_HOME, then java from PATH.
set "JAVA_EXE="
if exist ".tools\jdk\jdk-21.0.13.1+2\bin\java.exe" set "JAVA_EXE=%CD%\.tools\jdk\jdk-21.0.13.1+2\bin\java.exe"
if not defined JAVA_EXE if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
if not defined JAVA_EXE set "JAVA_EXE=java"

if not exist "target\shop-1.0.0.jar" (
    echo JAR not found - building the project first...
    call "%~dp0build.bat"
    if errorlevel 1 exit /b 1
)

echo.
echo Site:   http://localhost:8080
echo Admin:  http://localhost:8080/admin   (login: admin, password: admin123)
echo Stop:   Ctrl+C
echo.
"%JAVA_EXE%" -jar target\shop-1.0.0.jar --spring.profiles.active=dev %*
