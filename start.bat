@echo off
cd /d "%~dp0"
echo Starting AI Study Buddy at http://localhost:5000 ...
".venv\Scripts\python.exe" "backend\app.py"
pause
