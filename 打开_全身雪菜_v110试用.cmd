@echo off
setlocal
cd /d "%~dp0"
call "tools\find_pythonw.cmd"
if not defined PYW exit /b 1
start "" "%PYW%" -B -X utf8 "run_live2d.py" --setsuna-fullbody-v110 %*
