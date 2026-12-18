@echo off
setlocal
cd /d "%~dp0"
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
echo Ready. Start run.bat
exit /b 0
:failed
echo Setup failed. Check Python 3.10+ and the errors above.
pause
exit /b 1
