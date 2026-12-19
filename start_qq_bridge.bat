@echo off
setlocal
cd /d "%~dp0" || exit /b 1
call python_env.cmd run
if errorlevel 1 goto done
"%PYTHON_EXEC%" -B -X utf8 qq_bridge.py
:done
if not defined SETSUNA_NO_PAUSE pause
