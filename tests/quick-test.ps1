Write-Host "Testing if verify routes are working..." -ForegroundColor Cyan

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook/test" -Method Post -ContentType "application/json" -Body '{"test":"data"}'
    Write-Host "SUCCESS! Route is working" -ForegroundColor Green
    Write-Host ($response | ConvertTo-Json)
} catch {
    Write-Host "FAILED! Route not working" -ForegroundColor Red
    Write-Host "Error:" $_.Exception.Message
    Write-Host "Status Code:" $_.Exception.Response.StatusCode.value__
}
