# Expo Development Server Startup Script (Fixed)
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Expo Development Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set API URL environment variable
$env:EXPO_PUBLIC_API_URL = "http://localhost:5000/api"

# Change to app directory
Set-Location $PSScriptRoot

Write-Host "Choose connection mode:" -ForegroundColor Yellow
Write-Host "1. Tunnel mode (works anywhere, requires ngrok)" -ForegroundColor Gray
Write-Host "2. LAN mode (same WiFi network, faster)" -ForegroundColor Gray
Write-Host ""
$choice = Read-Host "Enter choice (1 or 2, default: 2)"

if ($choice -eq "1") {
    Write-Host "Starting Expo with tunnel mode..." -ForegroundColor Yellow
    Write-Host "This will show a QR code you can scan with Expo Go app" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
    Write-Host ""
    npx expo start --tunnel
} else {
    Write-Host "Starting Expo with LAN mode..." -ForegroundColor Yellow
    Write-Host "Make sure your phone and computer are on the same WiFi network" -ForegroundColor Yellow
    Write-Host "This will show a QR code you can scan with Expo Go app" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
    Write-Host ""
    npx expo start --lan
}

