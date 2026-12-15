<#
.SYNOPSIS
  Lance en local le backend FastAPI + le frontend Next.js de l'application comptable.

.DESCRIPTION
  - Backend : uvicorn app.main:app (backend\.venv314\Scripts\python.exe si present).
    DB par defaut : SQLite temporaire %TEMP%\kilo\comptable-local.db
    (ou $env:DATABASE_URL si deja defini). Ne touche pas une vraie DB.
  - Frontend : npm run start (prod) ou npm run dev (-Dev), dans $FrontendDir.
    Par defaut : frontend\ du depot si node_modules existe, sinon la copie de
    travail %TEMP%\kilo\frontend-check si elle existe (cas E: exFAT sans node_modules).
  - Attend GET /health du backend et GET / du frontend, puis affiche les URL.
  - Les PID sont enregistres dans %TEMP%\kilo\comptable-local.pids.json
    (utilise par scripts\arreter-local.ps1). Logs dans %TEMP%\kilo\logs-comptable\.

.PARAMETER BackendPort
  Port du backend (defaut 8000). Le proxy /api/v1 du frontend est configure
  par frontend\next.config.js via $env:BACKEND_URL, et Next fige les rewrites
  au BUILD (.next/routes-manifest.json) : ce script positionne donc
  BACKEND_URL=http://127.0.0.1:<BackendPort> avant le build (-Build) et avant
  le demarrage frontend. Avec un build preexistant et BackendPort != 8000,
  relancer avec -Build pour refiger le proxy sur le bon port.

.PARAMETER FrontendPort
  Port du frontend (defaut 3000).

.PARAMETER Demo
  Mode sans connexion : AUTH_DISABLED=true (utilisateur demo@comptable.local,
  aucun Redis requis) + seed_demo.py execute avant demarrage (idempotent).
  Sans -Demo, les endpoints authentifies exigent Redis sur localhost:6379
  (la verification blacklist du token y est obligatoire, cf. app/core/security.py).

.PARAMETER SeedLocalAdmin
  Execute seed_admin.py avant demarrage (admin@comptable.com).
  Mot de passe : $env:ADMIN_SEED_PASSWORD, sinon "admin-local" (imprime).

.PARAMETER Build
  Execute `npm run build` dans le frontend avant demarrage (ignore si build recent non requis).

.PARAMETER Dev
  Frontend en `npm run dev` au lieu de `npm run build` + `npm run start`.

.PARAMETER OpenBrowser
  Ouvre http://127.0.0.1:<FrontendPort> dans le navigateur apres demarrage.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\lancer-local.ps1
  powershell -ExecutionPolicy Bypass -File scripts\lancer-local.ps1 -Demo -OpenBrowser
  powershell -ExecutionPolicy Bypass -File scripts\lancer-local.ps1 -BackendPort 8001 -Demo
#>
[CmdletBinding()]
param(
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 3000,
    [switch]$Demo,
    [switch]$SeedLocalAdmin,
    [switch]$Build,
    [switch]$Dev,
    [switch]$OpenBrowser,
    [string]$FrontendDir = ""
)
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $Root "backend"
$TempDir = Join-Path $env:TEMP "kilo"
$LogDir = Join-Path $TempDir "logs-comptable"
$PidFile = Join-Path $TempDir "comptable-local.pids.json"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Get-PortOwner($Port) {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $conn) { return $null }
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($conn.OwningProcess)" -ErrorAction SilentlyContinue
    return [PSCustomObject]@{ Pid = $conn.OwningProcess; Name = $proc.Name; CommandLine = $proc.CommandLine }
}

function Wait-HttpOk($Url, $TimeoutSec, $Label) {
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        try {
            $r = Invoke-WebRequest -Uri $Url -TimeoutSec 3 -UseBasicParsing
            if ($r.StatusCode -eq 200) { Write-Host "  OK  $Label -> $Url (200)"; return $true }
        } catch { Start-Sleep -Milliseconds 800 }
    }
    Write-Warning "  ECHEC $Label -> $Url apres ${TimeoutSec}s (voir logs dans $LogDir)"
    return $false
}

# --- Verifications prealables -------------------------------------------------
foreach ($p in @($BackendPort, $FrontendPort)) {
    $owner = Get-PortOwner $p
    if ($owner) {
        throw "Port $p deja occupe par PID $($owner.Pid) ($($owner.Name)) : $($owner.CommandLine) -- liberer le port ou choisir un autre port (ex. -BackendPort 8001)."
    }
}

$PythonExe = Join-Path $BackendDir ".venv314\Scripts\python.exe"
if (-not (Test-Path -LiteralPath $PythonExe)) { $PythonExe = Join-Path $BackendDir ".venv\Scripts\python.exe" }
if (-not (Test-Path -LiteralPath $PythonExe)) { $PythonExe = "python" }
Write-Host "Backend python : $PythonExe"

if (-not $FrontendDir) {
    $candRepo = Join-Path $Root "frontend"
    $candTemp = Join-Path $TempDir "frontend-check"
    if (Test-Path -LiteralPath (Join-Path $candRepo "node_modules")) { $FrontendDir = $candRepo }
    elseif (Test-Path -LiteralPath (Join-Path $candTemp "node_modules")) {
        $FrontendDir = $candTemp
        Write-Host "node_modules absent dans $candRepo -> copie de travail utilisee : $FrontendDir"
        Write-Host "  (resynchroniser d'abord : robocopy `"$candRepo\src`" `"$candTemp\src`" /MIR)"
    } else { $FrontendDir = $candRepo }
}
if (-not (Test-Path -LiteralPath (Join-Path $FrontendDir "node_modules"))) {
    throw "node_modules introuvable dans $FrontendDir : lancer d'abord `npm ci` la-bas (ou -FrontendDir <dossier avec node_modules>)."
}
Write-Host "Frontend dir   : $FrontendDir"

# --- Base de donnees -----------------------------------------------------------
if (-not $env:DATABASE_URL) {
    $dbPath = (Join-Path $TempDir "comptable-local.db") -replace '\\', '/'
    $env:DATABASE_URL = "sqlite+aiosqlite:///$dbPath"
}
Write-Host "DATABASE_URL   : $env:DATABASE_URL"
if (-not $env:JWT_SECRET_KEY) { $env:JWT_SECRET_KEY = "dev-local-secret-change-me-32chars-min" }
if (-not $env:SECRET_KEY)    { $env:SECRET_KEY    = "dev-local-secret-change-me-32chars-min" }

if ($Demo) {
    $env:AUTH_DISABLED = "true"
    Write-Host "Mode Demo : AUTH_DISABLED=true + seed_demo.py"
    Push-Location $BackendDir
    try { & $PythonExe seed_demo.py } finally { Pop-Location }
    if ($LASTEXITCODE -ne 0) { throw "seed_demo.py a echoue (exit $LASTEXITCODE)" }
}
if ($SeedLocalAdmin) {
    if (-not $env:ADMIN_SEED_PASSWORD) {
        $env:ADMIN_SEED_PASSWORD = "admin-local"
        Write-Host "Seed admin : mot de passe ADMIN_SEED_PASSWORD non defini -> 'admin-local' (a changer)"
    }
    Push-Location $BackendDir
    try { & $PythonExe seed_admin.py } finally { Pop-Location }
    if ($LASTEXITCODE -ne 0) { throw "seed_admin.py a echoue (exit $LASTEXITCODE)" }
}

# --- Build frontend (option) ---------------------------------------------------
# Next fige les rewrites dans .next/routes-manifest.json AU BUILD : BACKEND_URL
# doit etre positionne AVANT npm run build, sinon le proxy /api/v1 reste sur
# le defaut http://localhost:8000 de next.config.js.
$env:BACKEND_URL = "http://127.0.0.1:$BackendPort"
if ($Build -and -not $Dev) {
    Write-Host "npm run build (frontend, BACKEND_URL=$env:BACKEND_URL)..."
    Push-Location $FrontendDir
    try { npm run build; if ($LASTEXITCODE -ne 0) { throw "npm run build a echoue (exit $LASTEXITCODE)" } }
    finally { Pop-Location }
} elseif (-not $Dev -and -not (Test-Path -LiteralPath (Join-Path $FrontendDir ".next\BUILD_ID"))) {
    throw "Build frontend absent ($FrontendDir\.next) : relancer avec -Build, ou utiliser -Dev."
}

# --- Demarrage -----------------------------------------------------------------
$Stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$BackendOut = Join-Path $LogDir "backend-$Stamp.out.log"
$BackendErr = Join-Path $LogDir "backend-$Stamp.err.log"
$FrontOut   = Join-Path $LogDir "frontend-$Stamp.out.log"
$FrontErr   = Join-Path $LogDir "frontend-$Stamp.err.log"

$backendProc = Start-Process -FilePath $PythonExe `
    -ArgumentList @("-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "$BackendPort") `
    -WorkingDirectory $BackendDir -RedirectStandardOutput $BackendOut -RedirectStandardError $BackendErr -PassThru -WindowStyle Hidden

if ($Dev) {
    $npmArgs = if ($FrontendPort -eq 3000) { @("run", "dev") } else { @("run", "dev", "--", "-p", "$FrontendPort") }
} else {
    $npmArgs = if ($FrontendPort -eq 3000) { @("run", "start") } else { @("exec", "--", "next", "start", "-p", "$FrontendPort") }
}
$frontProc = Start-Process -FilePath "npm.cmd" -ArgumentList $npmArgs `
    -WorkingDirectory $FrontendDir -RedirectStandardOutput $FrontOut -RedirectStandardError $FrontErr -PassThru -WindowStyle Hidden

@{ backendPid = $backendProc.Id; frontendPid = $frontProc.Id; backendPort = $BackendPort; frontendPort = $FrontendPort; startedAt = (Get-Date).ToString("o") } |
    ConvertTo-Json | Set-Content -LiteralPath $PidFile -Encoding utf8

Write-Host "Backend  PID $($backendProc.Id) : http://127.0.0.1:$BackendPort/health  /docs (logs: $BackendOut)"
Write-Host "Frontend PID $($frontProc.Id) : http://127.0.0.1:$FrontendPort (logs: $FrontOut)"
if ($BackendPort -ne 8000 -and -not $Build -and -not $Dev) {
    Write-Warning "BackendPort=$BackendPort != 8000 avec un build preexistant : le proxy /api/v1 de ce build pointe peut-etre encore sur localhost:8000 (rewrites figees au build). Relancer avec -Build -BackendPort $BackendPort pour le refiger."
}

Write-Host "Attente des services..."
$okBackend = Wait-HttpOk "http://127.0.0.1:$BackendPort/health" 60 "backend /health"
$okFront   = Wait-HttpOk "http://127.0.0.1:$FrontendPort/" 60 "frontend /"

if (-not $okBackend) { Write-Warning "Backend non pret : consulter $BackendErr" }
if (-not $okFront)   { Write-Warning "Frontend non pret : consulter $FrontErr" }
if ($Demo) { Write-Host "Mode Demo : ouvrir l'app sans connexion (utilisateur demo@comptable.local)." }

Write-Host ""
Write-Host "Arret : scripts\arreter-local.ps1"
if ($OpenBrowser -and $okFront) { Start-Process "http://127.0.0.1:$FrontendPort" }
