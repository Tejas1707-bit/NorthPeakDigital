# NorthPeak Digital — Deployment Script
# Run AFTER: gh auth login

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "`n=== NorthPeak Digital Deployment ===" -ForegroundColor Cyan

# Verify GitHub auth
gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "`nPlease log in first:" -ForegroundColor Yellow
    Write-Host "  gh auth login" -ForegroundColor White
    Write-Host "`nThen run this script again.`n" -ForegroundColor Yellow
    exit 1
}

$repoName = "northpeak-digital"

# Check if remote already exists
$remote = git remote get-url origin 2>$null
if (-not $remote) {
    Write-Host "`nCreating GitHub repository: $repoName" -ForegroundColor Green
    gh repo create $repoName `
        --public `
        --source=. `
        --remote=origin `
        --description "Premium one-page agency website for NorthPeak Digital" `
        --push
} else {
    Write-Host "`nRemote already configured. Pushing to origin..." -ForegroundColor Green
    git push -u origin main
}

if ($LASTEXITCODE -eq 0) {
    $url = gh repo view --json url -q .url
    Write-Host "`nGitHub repo live at:" -ForegroundColor Green
    Write-Host "  $url" -ForegroundColor White

    Write-Host "`n--- Next: Deploy to Vercel ---" -ForegroundColor Cyan
    Write-Host "1. Open https://vercel.com/new" -ForegroundColor White
    Write-Host "2. Import your GitHub repo: $repoName" -ForegroundColor White
    Write-Host "3. Leave Framework Preset as 'Other'" -ForegroundColor White
    Write-Host "4. Click Deploy (no build command needed)" -ForegroundColor White
    Write-Host "`nDone! Your site will be live in ~30 seconds.`n" -ForegroundColor Green
} else {
    Write-Host "`nPush failed. Check errors above.`n" -ForegroundColor Red
    exit 1
}
