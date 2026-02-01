@echo off
echo Starting Collaborative Document Editor...
echo.

REM Kill existing Node processes
echo Cleaning up existing processes...
taskkill /IM node.exe /F >nul 2>&1
taskkill /IM npm.exe /F >nul 2>&1

echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

REM Start backend server
echo Starting backend server...
start "Backend Server - DO NOT CLOSE" cmd /k "echo Backend Server Running && node simple-server.js"

REM Wait for backend to start
echo Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

REM Start frontend server
echo Starting frontend server...
start "Frontend Server - DO NOT CLOSE" cmd /k "echo Frontend Server Running && cd client && npm start"

echo.
echo ========================================
echo  Collaborative Document Editor Started
echo ========================================
echo.
echo Backend will start on an available port
echo Frontend will open at: http://localhost:3000
echo.
echo IMPORTANT: Keep both terminal windows open!
echo.
pause