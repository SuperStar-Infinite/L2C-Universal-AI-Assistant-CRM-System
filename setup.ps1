# Quick Setup Script for Windows
# Run this in PowerShell: .\setup.ps1

Write-Host "🚀 AI Lead Assistant Platform - Setup Script" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "📝 Creating .env file from .env.example..." -ForegroundColor Yellow
    if (Test-Path .env.example) {
        Copy-Item .env.example .env
        Write-Host "✅ .env file created!" -ForegroundColor Green
        Write-Host "⚠️  Please edit .env and add your SECRET_KEY and API keys" -ForegroundColor Yellow
    } else {
        Write-Host "❌ .env.example not found!" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

# Check Docker
Write-Host ""
Write-Host "🐳 Checking Docker..." -ForegroundColor Cyan
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker not found. Please install Docker Desktop." -ForegroundColor Red
    Write-Host "   Download from: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Check Node.js
Write-Host ""
Write-Host "📦 Checking Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js 18+." -ForegroundColor Red
    Write-Host "   Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check pnpm
Write-Host ""
Write-Host "📦 Checking pnpm..." -ForegroundColor Cyan
try {
    $pnpmVersion = pnpm --version
    Write-Host "✅ pnpm found: v$pnpmVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  pnpm not found. Installing..." -ForegroundColor Yellow
    npm install -g pnpm
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ pnpm installed!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to install pnpm. You can use npm instead." -ForegroundColor Red
    }
}

# Install frontend dependencies
Write-Host ""
Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Cyan
Set-Location frontend
if (Test-Path node_modules) {
    Write-Host "✅ node_modules already exists, skipping..." -ForegroundColor Green
} else {
    if (Get-Command pnpm -ErrorAction SilentlyContinue) {
        pnpm install
    } else {
        npm install
    }
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Frontend dependencies installed!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
        Set-Location ..
        exit 1
    }
}
Set-Location ..

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Edit .env file and add your SECRET_KEY (optional for frontend-only)" -ForegroundColor White
Write-Host "2. For frontend-only: cd frontend && pnpm dev" -ForegroundColor White
Write-Host "3. For full stack: docker compose up -d --build" -ForegroundColor White
Write-Host ""
Write-Host "📖 See QUICK_SETUP.md for detailed instructions" -ForegroundColor Yellow

