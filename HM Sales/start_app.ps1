Write-Host "Starting Hospital Management System..." -ForegroundColor Green

# Start Backend
Write-Host "Starting Backend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\HospitalManagementSystem\HM Sales\backend'; npm run dev"

# Start Frontend
Write-Host "Starting Frontend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\HospitalManagementSystem\HM Sales\frontend'; npm run dev"

Write-Host "Both services started in separate windows." -ForegroundColor Green
Write-Host "Backend typically runs on: http://localhost:5000" -ForegroundColor Gray
Write-Host "Frontend typically runs on: http://localhost:5174" -ForegroundColor Gray
