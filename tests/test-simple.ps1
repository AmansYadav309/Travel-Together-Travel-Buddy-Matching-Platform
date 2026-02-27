# Simple webhook test
$userId = "68ceaab65f143388c1107556"
$webhookSecret = "wbhsec_93fdecae-45fa-4366-a57f-0ef083722fe0"

$payload = '{"type":"inquiry.approved","data":{"type":"inquiry","id":"inq_dqzB7LBnfqE2oh86ggZ7KpQzc7fM","attributes":{"status":"approved","reference-id":"68ceaab65f143388c1107556"}}}'

# Create signature
$hmacsha = New-Object System.Security.Cryptography.HMACSHA256
$hmacsha.Key = [Text.Encoding]::UTF8.GetBytes($webhookSecret)
$signatureBytes = $hmacsha.ComputeHash([Text.Encoding]::UTF8.GetBytes($payload))
$signature = [BitConverter]::ToString($signatureBytes).Replace("-", "").ToLower()

Write-Host "Testing webhook..." -ForegroundColor Cyan
Write-Host "Signature: $signature"

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/verify/webhook" `
        -Method Post `
        -ContentType "application/json" `
        -Headers @{"Persona-Signature" = $signature} `
        -Body $payload

    Write-Host "SUCCESS!" -ForegroundColor Green
    Write-Host ($response | ConvertTo-Json)
    
} catch {
    Write-Host "FAILED!" -ForegroundColor Red
    Write-Host $_.Exception.Message
}
