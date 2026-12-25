@echo off
cd /d "%~dp0"
py -3 -V >nul 2>&1
if not errorlevel 1 (
  py -3 -I start.py
  goto end
)
python -V >nul 2>&1
if errorlevel 1 (
  echo Install Python 3 from python.org and retry.
  goto end
)
python -I start.py
:end
pause
