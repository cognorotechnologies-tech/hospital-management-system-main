# Force kill all node processes
Write-Host "`n=== Killing all Node.js processes ===" -ForegroundColor Yellow
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Navigate and start backend
Write-Host "`n=== Starting Backend Server ===" -ForegroundColor Green
Set-Location "d:\HospitalManagementSystem\HM Sales\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "`nBackend server starting in new window..." -ForegroundColor Cyan
Write-Host "Wait for it to fully start, then refresh your browser!`n" -ForegroundColor Cyan
