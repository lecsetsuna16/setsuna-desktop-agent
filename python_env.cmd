@echo off
rem Called from the project root. The Python probe returns a fixed slot ID.
set "PYTHON_EXEC="
set "PYTHONHOME="
set "PYTHONPATH="
set "PYTHONNOUSERSITE=1"
set "PYTHONUTF8=1"
set "SETSUNA_MODE=%~1"
for %%P in ("runtime\python.exe" "venv\Scripts\python.exe" ".setsuna-venv\Scripts\python.exe" ".venv\Scripts\python.exe" ".setsuna-python\python.exe" "%SETSUNA_PYTHON%") do (
    if exist "%%~P" (
        call :probe "%%~P"
        if not errorlevel 1 goto selected
        if errorlevel 3 goto unavailable
        if errorlevel 2 exit /b 1
    )
)
rem Query installed runtimes before invoking a launcher that may auto-install.
set "PYLAUNCHER_ALLOW_INSTALL="
set "PYLAUNCHER_ALWAYS_INSTALL="
set "PYTHON_MANAGER_AUTOMATIC_INSTALL=false"
where.exe py.exe >nul 2>&1
if errorlevel 1 goto path_search
py.exe -0p 2>nul | findstr.exe /i /l "python.exe" >nul
if not errorlevel 1 (
    call :probe py.exe -3
    if not errorlevel 1 goto selected
    if errorlevel 3 goto unavailable
    if errorlevel 2 exit /b 1
)
:path_search
for /f "delims=" %%P in ('where.exe python.exe 2^>nul ^| findstr.exe /i /v /l "\Microsoft\WindowsApps\python.exe"') do (
    call :probe "%%P"
    if not errorlevel 1 goto selected
    if errorlevel 3 goto unavailable
    if errorlevel 2 exit /b 1
)
for %%V in (312 311 313 310 314) do (
    if exist "%LOCALAPPDATA%\Programs\Python\Python%%V\python.exe" (
        call :probe "%LOCALAPPDATA%\Programs\Python\Python%%V\python.exe"
        if not errorlevel 1 goto selected
        if errorlevel 3 goto unavailable
        if errorlevel 2 exit /b 1
    )
)
for /d %%D in ("%APPDATA%\uv\python\cpython-3.*-windows-x86_64-none") do (
    if exist "%%~fD\python.exe" (
        call :probe "%%~fD\python.exe"
        if not errorlevel 1 goto selected
        if errorlevel 3 goto unavailable
        if errorlevel 2 exit /b 1
    )
)
:unavailable
if /i "%SETSUNA_MODE%"=="install" exit /b 2
echo [Setsuna] No compatible Python. Run install.cmd to set up a local Python 3.12.
exit /b 1

:probe
"%~1" %~2 -I -B -X utf8 python_env.py %SETSUNA_MODE%
set "SETSUNA_SLOT=%errorlevel%"
if "%SETSUNA_SLOT%"=="21" exit /b 3
if "%SETSUNA_SLOT%"=="20" exit /b 2
if "%SETSUNA_SLOT%"=="10" set "PYTHON_EXEC=runtime\python.exe"
if "%SETSUNA_SLOT%"=="11" set "PYTHON_EXEC=venv\Scripts\python.exe"
if "%SETSUNA_SLOT%"=="12" set "PYTHON_EXEC=.setsuna-venv\Scripts\python.exe"
if "%SETSUNA_SLOT%"=="13" set "PYTHON_EXEC=.venv\Scripts\python.exe"
if "%SETSUNA_SLOT%"=="14" set "PYTHON_EXEC=python.exe"
if "%SETSUNA_SLOT%"=="15" set "PYTHON_EXEC=.setsuna-python\python.exe"
if defined PYTHON_EXEC exit /b 0
exit /b 1

:selected
if "%SETSUNA_SLOT%"=="14" exit /b 0
if not exist "%PYTHON_EXEC%" exit /b 1
exit /b 0
