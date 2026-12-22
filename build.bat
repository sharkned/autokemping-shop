@echo off
setlocal
cd /d "%~dp0"

rem Build the project. If a local toolchain exists in .tools (JDK 21 + Maven 3.9),
rem it is used automatically; otherwise JAVA_HOME and Maven from PATH are used.
if exist ".tools\jdk\jdk-21.0.13.1+2\bin\java.exe" set "JAVA_HOME=%CD%\.tools\jdk\jdk-21.0.13.1+2"
set "MVN_CMD="
if exist ".tools\mvn\apache-maven-3.9.9\bin\mvn.cmd" set "MVN_CMD=%CD%\.tools\mvn\apache-maven-3.9.9\bin\mvn.cmd"
if not defined MVN_CMD (
    where mvn >nul 2>nul
    if not errorlevel 1 set "MVN_CMD=mvn"
)
if not defined MVN_CMD (
    echo [ERROR] Maven not found. Install Maven 3.9+ or restore the .tools folder.
    exit /b 1
)
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"

call "%MVN_CMD%" -B -DskipTests package %*
if errorlevel 1 (
    echo [ERROR] Build failed - see messages above.
    exit /b 1
)
echo.
echo Done: target\shop-1.0.0.jar
