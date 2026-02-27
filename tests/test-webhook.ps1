# Test Webhook PowerShell Script
# This sends a simulated Persona webhook to test your endpoint

$userId = "68f0b46dd58fc535c0cf3ae2"

$body = @{
    type = "inquiry.approved"
    data = @{
        type = "inquiry"
        id = "inq_test123"
        attributes = @{
            status = "approved"
            "reference-id" = $userId
            referenceId = $userId
            fields = @{
                "reference-id" = @{
                    value = $userId
                }
            }
        }
    }
} | ConvertTo-Json -Depth 10

Write-Host "`n=== Testing Webhook Endpoint ===" -ForegroundColor Cyan
Write-Host "User ID: $userId" -ForegroundColor Yellow
Write-Host "Sending test webhook to: http://localhost:3000/verify/webhook/test`n" -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook/test" `
        -Method Post `
        -ContentType "application/json" `
        -Body $body

    Write-Host "`n✅ Webhook test successful!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Cyan
    Write-Host ($response | ConvertTo-Json) -ForegroundColor White
    
    Write-Host "`n=== Now check your verification status ===" -ForegroundColor Cyan
    Write-Host "Run this in browser console while logged in:" -ForegroundColor Yellow
    Write-Host "fetch('/verify/debug/status').then(r => r.json()).then(console.log)" -ForegroundColor White
    
} catch {
    Write-Host "`n❌ Webhook test failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "`nMake sure your server is running on port 3000" -ForegroundColor Yellow
}

Write-Host ""
