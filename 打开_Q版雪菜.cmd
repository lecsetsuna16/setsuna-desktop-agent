@echo off

setlocal

cd /d "%~dp0"

set "RESONA_SETSUNA_FORM_FOR_SESSION=chibi"

call tools\find_pythonw.cmd

if not defined PYW exit /b 1

start "" "%PYW%" run_live2d.py --setsuna-chibi %*

