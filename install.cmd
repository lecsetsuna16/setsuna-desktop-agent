@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if /i "%~1"=="--check-python" goto check
call python_env.cmd install
if not errorlevel 2 goto selected
rem The selector requests a download only for a missing compatible interpreter.
for %%A in (%*) do (
    for %%B in (--offline --list --help -h --shortcut --basic) do if /i "%%~A"=="%%B" goto unavailable
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ".\bootstrap_python.ps1"
if errorlevel 1 goto failed
call python_env.cmd install
:selected
if errorlevel 1 goto failed
if not defined PYTHON_EXEC goto failed
echo [Setsuna] %PYTHON_EXEC%
"%PYTHON_EXEC%" -B -X utf8 modules_setup.py %*
if errorlevel 1 goto failed
if not defined SETSUNA_MENU echo Ready. Start run.bat
exit /b 0
:unavailable
echo No compatible Python. Run install.cmd online first.
:failed
echo Setup failed. Try install.cmd --check-python and check the errors above.
if not defined SETSUNA_MENU if not defined SETSUNA_NO_PAUSE pause
exit /b 1
:check
call python_env.cmd check
exit /b %errorlevel%
