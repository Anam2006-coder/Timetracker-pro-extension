@echo off
echo Stopping all collaborative editor processes...

REM Kill processes on port 4567 (backend)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4567') do (
    echo Stopping backend server (PID: %%a)
    taskkill /PID %%a /F
)

REM Kill processes on port 3000 (frontend)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
    echo Stopping frontend client (PID: %%a)
    taskkill /PID %%a /F
)

echo.
echo All processes stopped.
pause