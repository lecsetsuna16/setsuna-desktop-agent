@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if /i "%~1"=="--check-python" goto check
call python_env.cmd install
if errorlevel 1 goto failed
echo [Setsuna] %PYTHON_EXEC%
"%PYTHON_EXEC%" -B -X utf8 modules_setup.py %*
if errorlevel 1 goto failed
if not defined SETSUNA_MENU echo Ready. Start run.bat
exit /b 0
:failed
echo Setup failed. Try install.cmd --check-python and check the errors above.
if not defined SETSUNA_MENU if not defined SETSUNA_NO_PAUSE pause
exit /b 1
:check
call python_env.cmd check
exit /b %errorlevel%
