@echo off
setlocal
cd /d "%~dp0.." || exit /b 1
set "SETSUNA_MENU=1"
call install.cmd --preset fullbody_v110
set "rc=%errorlevel%"
if not defined SETSUNA_NO_PAUSE pause
exit /b %rc%
