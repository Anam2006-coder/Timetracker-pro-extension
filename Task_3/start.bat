@echo off
echo Killing all Node.js processes...
taskkill /IM node.exe /F 2>nul
taskkill /IM npm.exe /F 2>nul

echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo Starting backend server...
start "Backend Server" cmd /k "node server.js"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting frontend server...
start "Frontend Server" cmd /k "cd client && npm start"

echo Both servers are starting...
echo Backend: http://localhost:4567
echo Frontend: http://localhost:3000
pause