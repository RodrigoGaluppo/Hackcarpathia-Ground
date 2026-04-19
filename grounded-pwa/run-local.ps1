param(
  [switch]$SkipModelPull = $true,
  [switch]$NoSim
)

$ErrorActionPreference = "Stop"

Set-Location -LiteralPath $PSScriptRoot

function Test-OllamaRunning {
  try {
    $null = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:11434/api/tags" -TimeoutSec 2
    return $true
  } catch {
    return $false
  }
}

function Ensure-Ollama {
  $ollama = Get-Command ollama -ErrorAction SilentlyContinue
  if (-not $ollama) {
    Write-Host "Ollama is not installed or not on PATH."
    Write-Host "Install from: https://ollama.com/download (then rerun this script)."
    return $false
  }

  if (Test-OllamaRunning) { return $true }

  Write-Host "Starting Ollama server..."
  Start-Process -FilePath $ollama.Source -ArgumentList "serve" -WindowStyle Hidden | Out-Null
  Start-Sleep -Seconds 2
  if (Test-OllamaRunning) { return $true }

  Write-Host "Ollama didn't start in time. Start it manually: ollama serve"
  return $false
}

function Pull-Models {
  param([string[]]$Models)
  $ollama = Get-Command ollama -ErrorAction SilentlyContinue
  if (-not $ollama) { return }
  foreach ($m in $Models) {
    Write-Host "Pulling $m ..."
    & $ollama.Source pull $m
  }
}

if (Test-Path -LiteralPath ".\\node_modules" -PathType Container) {
  Write-Host "node_modules present."
} else {
  Write-Host "Installing npm deps..."
  npm install
}

$ollamaOk = Ensure-Ollama
if ($ollamaOk -and (-not $SkipModelPull)) {
  Pull-Models -Models @("gemma4:e2b", "gemma4:e4b", "embeddinggemma")
} else {
  Write-Host "Skipping model pulls for now (fast local run)."
}

Write-Host "Starting web + api..."
Start-Process -FilePath "cmd.exe" -ArgumentList "/c","cd /d `"$PSScriptRoot`" && npm run dev -- --host 127.0.0.1 --port 5173" -WindowStyle Normal | Out-Null
Start-Process -FilePath "cmd.exe" -ArgumentList "/c","cd /d `"$PSScriptRoot`" && npm run dev:server" -WindowStyle Normal | Out-Null

if (-not $NoSim) {
  Write-Host "Starting band simulator..."
  Start-Process -FilePath "cmd.exe" -ArgumentList "/c","cd /d `"$PSScriptRoot`" && npm run sim:band" -WindowStyle Normal | Out-Null
}

Write-Host ""
Write-Host "Open: http://127.0.0.1:5173"
Write-Host "API:  http://127.0.0.1:5174/api/health"
