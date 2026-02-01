@echo off
echo ========================================
echo  Collaborative Document Editor Launcher
echo ========================================

echo.
echo Step 1: Cleaning up any existing processes...

REM Kill any existing Node.js processes on ports 3000 and 4567
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4567') do (
    echo Killing process on port 4567 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
    echo Killing process on port 3000 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

echo.
echo Step 2: Starting backend server...
start "Backend Server" cmd /k "npm start"

echo.
echo Step 3: Waiting 5 seconds for server to start...
timeout /t 5 /nobreak >nul

echo.
echo Step 4: Starting frontend client...
start "Frontend Client" cmd /k "cd client && npm start"

echo.
echo ========================================
echo  Both services are starting...
echo  Backend: http://localhost:4567
echo  Frontend: http://localhost:3000
echo ========================================
echo.
echo The browser should open automatically.
echo If not, manually go to: http://localhost:3000
echo.
echo Press any key to exit this launcher...
pause >nul