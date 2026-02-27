Write-Host "Testing POST /verify/webhook (no signature)..." -ForegroundColor Cyan

$body = '{"test":"data"}'

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook" -Method Post -ContentType "application/json" -Body $body
    Write-Host "SUCCESS!" -ForegroundColor Green
    Write-Host ($response | ConvertTo-Json)
} catch {
    Write-Host "FAILED!" -ForegroundColor Red
    Write-Host "Status:" $_.Exception.Response.StatusCode.value__
    Write-Host "Message:" $_.Exception.Message
}
