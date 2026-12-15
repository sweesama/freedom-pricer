$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

Write-Host "[1/3] Checking JS syntax..." -ForegroundColor Cyan
foreach ($file in @("js\data.js", "js\calculator.js", "js\qrcode.js", "js\app.js")) {
  node --check $file
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "[2/3] Building clean static bundle into dist/..." -ForegroundColor Cyan
node "scripts\build.mjs"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "[3/3] Deploying dist/ to Cloudflare Pages (freedom-pricer)..." -ForegroundColor Cyan
wrangler pages deploy dist --project-name=freedom-pricer --branch=main
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Deployment complete: https://ziyouce.com (Pages origin: https://freedom-pricer.pages.dev)" -ForegroundColor Green
