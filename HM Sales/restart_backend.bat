@echo off
echo.
echo ========================================
echo  RESTARTING HM SALES BACKEND SERVER
echo ========================================
echo.
echo Killing all Node processes...
taskkill /F /IM node.exe >nul 2>&1

echo Waiting 2 seconds...
timeout /t 2 /nobreak >nul

echo.
echo Starting fresh backend server...
cd /d "d:\HospitalManagementSystem\HM Sales\backend"
start "HM Sales Backend" cmd /k "npm run dev"

echo.
echo ========================================
echo  Backend server restarted!
echo  Check the new terminal window.
echo ========================================
echo.
pause
