# Test webhook with the corrected secret
$userId = "68ceaab65f143388c1107556"  # Your actual user ID from screenshot
$webhookSecret = "wbhsec_93fdecae-45fa-4366-a57f-0ef083722fe0"  # Must match Persona dashboard

$payload = @{
    type = "inquiry.approved"
    data = @{
        type = "inquiry"
        id = "inq_dqzB7LBnfqE2oh86ggZ7KpQzc7fM"  # Your real inquiry ID
        attributes = @{
            status = "approved"
            "reference-id" = $userId
        }
    }
} | ConvertTo-Json -Depth 10 -Compress

# Create HMAC SHA256 signature
$hmacsha = New-Object System.Security.Cryptography.HMACSHA256
$hmacsha.Key = [Text.Encoding]::UTF8.GetBytes($webhookSecret)
$signatureBytes = $hmacsha.ComputeHash([Text.Encoding]::UTF8.GetBytes($payload))
$signature = [BitConverter]::ToString($signatureBytes).Replace("-", "").ToLower()

Write-Host "`n=== Testing Webhook with Corrected Secret ===" -ForegroundColor Cyan
Write-Host "User ID: $userId" -ForegroundColor Yellow
Write-Host "Webhook Secret: $webhookSecret" -ForegroundColor Yellow
Write-Host "Signature: $signature" -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook" `
        -Method Post `
        -ContentType "application/json" `
        -Headers @{
            "Persona-Signature" = $signature
        } `
        -Body $payload

    Write-Host "`n✅ SUCCESS! Webhook processed!" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json)" -ForegroundColor White
    
    Write-Host "`n=== Check Server Logs ===" -ForegroundColor Cyan
    Write-Host "You should see:" -ForegroundColor Yellow
    Write-Host "  ✅ Webhook signature verified successfully" -ForegroundColor Green
    Write-Host "  ✅ User verification status updated" -ForegroundColor Green
    Write-Host "  ✅ Trust score updated" -ForegroundColor Green
    
    Write-Host "`n=== Check Your Status ===" -ForegroundColor Cyan
    Write-Host "Run in browser console:" -ForegroundColor Yellow
    Write-Host "fetch('/verify/debug/status').then(r => r.json()).then(console.log)" -ForegroundColor White
    
} catch {
    Write-Host "`n❌ FAILED! Check error:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    
    Write-Host "`n🔍 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Check server logs for exact error" -ForegroundColor White
    Write-Host "2. Verify webhook secret in .env matches Persona dashboard" -ForegroundColor White
    Write-Host "3. Make sure you restarted server after changing" -ForegroundColor White
}

Write-Host ""
