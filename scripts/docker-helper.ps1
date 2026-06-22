param(
  [Parameter(Position = 0)]
  [ValidateSet("build", "start", "stop", "restart", "logs", "clean", "rebuild")]
  [string]$Command = "build"
)

$ProjectRoot = Split-Path -Parent $PSScriptRoot

switch ($Command) {
  "build" {
    Write-Host "=== Building NEXAI Docker images ===" -ForegroundColor Cyan
    Set-Location -LiteralPath $ProjectRoot
    docker-compose build
    Write-Host "Build complete!" -ForegroundColor Green
  }

  "start" {
    Write-Host "=== Starting NEXAI containers ===" -ForegroundColor Cyan
    Set-Location -LiteralPath $ProjectRoot
    docker-compose up -d
    Write-Host "NEXAI is running at http://localhost" -ForegroundColor Green
  }

  "stop" {
    Write-Host "=== Stopping NEXAI containers ===" -ForegroundColor Yellow
    Set-Location -LiteralPath $ProjectRoot
    docker-compose down
    Write-Host "Containers stopped." -ForegroundColor Yellow
  }

  "restart" {
    Write-Host "=== Restarting NEXAI containers ===" -ForegroundColor Cyan
    Set-Location -LiteralPath $ProjectRoot
    docker-compose restart
    Write-Host "Containers restarted." -ForegroundColor Green
  }

  "logs" {
    Set-Location -LiteralPath $ProjectRoot
    docker-compose logs -f
  }

  "clean" {
    Write-Host "=== Cleaning NEXAI Docker resources ===" -ForegroundColor Yellow
    Set-Location -LiteralPath $ProjectRoot
    docker-compose down -v
    docker system prune -f
    Write-Host "Clean complete." -ForegroundColor Green
  }

  "rebuild" {
    Write-Host "=== Rebuilding NEXAI from scratch ===" -ForegroundColor Cyan
    Set-Location -LiteralPath $ProjectRoot
    docker-compose down -v
    docker-compose build --no-cache
    docker-compose up -d
    Write-Host "NEXAI is running at http://localhost" -ForegroundColor Green
  }
}
