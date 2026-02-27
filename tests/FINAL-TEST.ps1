# Final comprehensive webhook test
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "FINAL WEBHOOK TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$userId = "68ceaab65f143388c1107556"
$webhookSecret = "wbhsec_93fdecae-45fa-4366-a57f-0ef083722fe0"

# Create payload
$payloadObj = @{
    type = "inquiry.approved"
    data = @{
        type = "inquiry"
        id = "inq_dqzB7LBnfqE2oh86ggZ7KpQzc7fM"
        attributes = @{
            status = "approved"
            "reference-id" = $userId
        }
    }
}

$payload = $payloadObj | ConvertTo-Json -Depth 10 -Compress

# Create signature
$hmacsha = New-Object System.Security.Cryptography.HMACSHA256
$hmacsha.Key = [Text.Encoding]::UTF8.GetBytes($webhookSecret)
$signatureBytes = $hmacsha.ComputeHash([Text.Encoding]::UTF8.GetBytes($payload))
$signature = [BitConverter]::ToString($signatureBytes).Replace("-", "").ToLower()

Write-Host "User ID: $userId" -ForegroundColor Yellow
Write-Host "Payload length:" $payload.Length -ForegroundColor Yellow
Write-Host "Signature: $signature`n" -ForegroundColor Yellow

try {
    Write-Host "Sending webhook..." -ForegroundColor Cyan
    
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook" `
        -Method Post `
        -ContentType "application/json" `
        -Headers @{"Persona-Signature" = $signature} `
        -Body $payload
    
    Write-Host "`n✅ SUCCESS! Webhook processed!" -ForegroundColor Green
    Write-Host "Response:" ($response | ConvertTo-Json) -ForegroundColor White
    
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "CHECK SERVER LOGS" -ForegroundColor Cyan
    Write-Host "You should see:" -ForegroundColor Yellow
    Write-Host "  ✅ Webhook signature verified" -ForegroundColor Green
    Write-Host "  ✅ User verification status updated" -ForegroundColor Green
    Write-Host "  ✅ Trust score updated" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Cyan
    
    Write-Host "Now verify in browser console:" -ForegroundColor Yellow
    Write-Host "fetch('/verify/debug/status').then(r => r.json()).then(console.log)" -ForegroundColor White
    Write-Host ""
    
} catch {
    Write-Host "`n❌ FAILED!" -ForegroundColor Red
    Write-Host "Status Code:" $_.Exception.Response.StatusCode.value__ -ForegroundColor Red
    Write-Host "Error:" $_.Exception.Message -ForegroundColor Red
    
    if ($_.Exception.Response) {
        try {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $responseBody = $reader.ReadToEnd()
            Write-Host "Response:" $responseBody -ForegroundColor Red
        } catch {}
    }
}

Write-Host ""
