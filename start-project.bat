@echo off
setlocal
set ROOT=%~dp0

start "Backend" cmd /k "cd /d "%ROOT%backend" && npm run dev"
start "Frontend" cmd /k "cd /d "%ROOT%frontend" && npm run dev"

echo Backend and frontend started.
echo Open http://localhost:5173
pause
