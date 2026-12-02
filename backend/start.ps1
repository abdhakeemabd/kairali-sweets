# Helper script to run Kairali Sweets Django backend cleanly on Windows
# (Avoids pip.exe Application Control blocks and ensures the local .venv is used)

$ErrorActionPreference = "Stop"

if (Test-Path Function:\deactivate) {
    deactivate
}

$VenvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path $VenvPython)) {
    Write-Host "Creating .venv..."
    python -m venv (Join-Path $PSScriptRoot ".venv")
}

& $VenvPython -c "import django, dotenv, rest_framework, corsheaders, django_filters" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Installing dependencies via python -m pip (no pip.exe)..."
    & $VenvPython -m pip install -r (Join-Path $PSScriptRoot "requirements.txt")
}

Write-Host "Starting Kairali Sweets Django API on http://127.0.0.1:8001 ..."
& $VenvPython (Join-Path $PSScriptRoot "manage.py") runserver 8001
