@echo off
setlocal enabledelayedexpansion
title Resona Tools Launcher
cd /d "%~dp0" || exit /b 1
call python_env.cmd run
if errorlevel 1 (
    pause
    exit /b 1
)

echo Using environment: %PYTHON_EXEC%
echo.
echo Available tools in tools/:
echo --------------------------------

set "count=0"
for %%f in (tools\*.py) do (
    set /a count+=1
    set "tool_!count!=%%f"
    echo !count!. %%~nxf
)

if %count% equ 0 (
    echo [ERROR] No Python scripts found in tools/ folder.
    pause
    exit /b
)

echo --------------------------------
echo.
set /p choice="Enter the number to run (or press Enter to exit): "

if "%choice%"=="" exit /b

if defined tool_%choice% (
    set "selected_tool=!tool_%choice%!"
    echo.
    echo [Resona] Launching: !selected_tool!
    echo --------------------------------
    "%PYTHON_EXEC%" "!selected_tool!"
    if !errorlevel! neq 0 (
        echo.
        echo [ERROR] Tool exited with error code: !errorlevel!
        pause
    ) else (
        echo.
        echo [Resona] Tool finished successfully.
        pause
    )
) else (
    echo [ERROR] Invalid selection: %choice%
    pause
)

endlocal
