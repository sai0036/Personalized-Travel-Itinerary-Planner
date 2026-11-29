@echo off
echo ===================================================
echo Starting WanderAI Travel Planner (Backend + Frontend)
echo ===================================================

echo Starting FastAPI Backend on http://127.0.0.1:8000...
start "WanderAI Backend" cmd /k "cd /d %~dp0backend && python run.py"

echo Waiting 2 seconds for backend initialization...
timeout /t 2 /nobreak >nul

echo Starting Vite Frontend on http://localhost:5173...
start "WanderAI Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Done! Open http://localhost:5173 in your browser.
