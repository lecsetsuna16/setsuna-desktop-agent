@echo off
setlocal
set "PYTHONUTF8=1"
cd /d "%~dp0" || exit /b 1
if exist "runtime\python.exe" (
    set "PY=runtime\python.exe"
    goto ready
)
if not exist "venv\Scripts\python.exe" (
    python -m venv venv
    if errorlevel 1 goto failed
)
set "PY=venv\Scripts\python.exe"
:ready
"%PY%" modules_setup.py %*
if errorlevel 1 goto failed
if not defined SETSUNA_MENU echo Ready. Start run.bat
exit /b 0
:failed
echo Setup failed. Check Python 3.10+ and the errors above.
if not defined SETSUNA_MENU pause
exit /b 1
