@echo off
setlocal
cd /d "%~dp0" || exit /b 1
call python_env.cmd run
if errorlevel 1 goto failed
"%PYTHON_EXEC%" -I -B -X utf8 v110_update.py
if errorlevel 1 goto failed
echo Restart the desktop pet to apply changes.
if not defined SETSUNA_NO_PAUSE pause
exit /b 0
:failed
echo Keep your existing files. Check the installed v110 version and Python environment.
if not defined SETSUNA_NO_PAUSE pause
exit /b 1
