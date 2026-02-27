# Full Webhook Test with Signature Verification
# This simulates a real Persona webhook

$userId = "68f0b46dd58fc535c0cf3ae2"
$webhookSecret = "wbhsec_d27eff66-f1b4-4569-9482-a967e1d07494"

$payload = @{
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
} | ConvertTo-Json -Depth 10 -Compress

# Create HMAC SHA256 signature
$hmacsha = New-Object System.Security.Cryptography.HMACSHA256
$hmacsha.Key = [Text.Encoding]::UTF8.GetBytes($webhookSecret)
$signatureBytes = $hmacsha.ComputeHash([Text.Encoding]::UTF8.GetBytes($payload))
$signature = [BitConverter]::ToString($signatureBytes).Replace("-", "").ToLower()

Write-Host "`n=== Testing FULL Webhook with Signature ===" -ForegroundColor Cyan
Write-Host "User ID: $userId" -ForegroundColor Yellow
Write-Host "Signature: $signature" -ForegroundColor Yellow
Write-Host "Endpoint: http://localhost:3000/verify/webhook`n" -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook" `
        -Method Post `
        -ContentType "application/json" `
        -Headers @{
            "Persona-Signature" = $signature
        } `
        -Body $payload

    Write-Host "`n✅ Full webhook test successful!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Cyan
    Write-Host ($response | ConvertTo-Json) -ForegroundColor White
    
    Write-Host "`n=== Checking if database was updated ===" -ForegroundColor Cyan
    Start-Sleep -Seconds 2
    
    Write-Host "Now check your status in browser console:" -ForegroundColor Yellow
    Write-Host "fetch('/verify/debug/status').then(r => r.json()).then(console.log)" -ForegroundColor White
    Write-Host "`nYou should see:" -ForegroundColor Yellow
    Write-Host "  verified: true" -ForegroundColor Green
    Write-Host "  aadhaarVerified: true" -ForegroundColor Green
    
} catch {
    Write-Host "`n❌ Webhook test failed!" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "`nResponse Body: $responseBody" -ForegroundColor Red
    }
}

Write-Host ""
