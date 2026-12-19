@echo off
setlocal
cd /d "%~dp0" || exit /b 1

:: 0. Check C++ Redistributable
powershell -Command "if (!(Test-Path 'HKLM:\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64') -and !(Test-Path 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\VisualStudio\14.0\VC\Runtimes\x64')) { exit 1 } else { exit 0 }" >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Microsoft Visual C++ Redistributable 2015-2022 is NOT installed!
    echo This is required for the application to run.
    echo Please download and install it from: https://aka.ms/vs/17/release/vc_redist.x64.exe
    echo.
    if not defined SETSUNA_NO_PAUSE pause
    exit /b 1
)

call python_env.cmd run
if errorlevel 1 (
    if not defined SETSUNA_NO_PAUSE pause
    exit /b 1
)

if /i "%~1"=="--qq" goto qq
:START
ffmpeg -version >nul 2>&1
if %errorlevel% equ 0 (
    echo [Resona] Using system FFmpeg
) else (
    if exist "ffmpeg\bin\ffmpeg.exe" (
        set "PATH=%~dp0ffmpeg\bin;%PATH%"
        echo [Resona] Added local FFmpeg to PATH
    ) else (
        echo [WARNING] FFmpeg not found in system PATH or local directory! Audio functions may fail.
    )
)

echo [Resona] Using environment: %PYTHON_EXEC%
"%PYTHON_EXEC%" -B -X utf8 main.py
if %errorlevel% neq 0 (
    echo [Resona] Program exited with error code: %errorlevel%
    if not defined SETSUNA_NO_PAUSE pause
    exit /b 1
)
endlocal
exit /b 0

:qq
if not exist "qq_bridge.py" (
    echo Install the web add-on first.
    exit /b 1
)
"%PYTHON_EXEC%" -B -X utf8 qq_bridge.py
exit /b %errorlevel%
