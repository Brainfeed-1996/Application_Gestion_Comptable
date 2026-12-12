<#
.SYNOPSIS
  Arrete backend + frontend lances par scripts\lancer-local.ps1.

.DESCRIPTION
  1. Lit %TEMP%\kilo\comptable-local.pids.json et arrete ces PID (arbre complet).
  2. A defaut de fichier PID, cherche les listeners sur les ports donnes et
     n'arrete QUE les processus python/node (uvicorn/next) : tout autre
     proprietaire (ex. une autre application ecoutant sur 8000) est signale
     et laisse intact.

.PARAMETER BackendPort
  Port backend a liberer en mode fallback (defaut 8000).

.PARAMETER FrontendPort
  Port frontend a liberer en mode fallback (defaut 3000).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\arreter-local.ps1
  powershell -ExecutionPolicy Bypass -File scripts\arreter-local.ps1 -BackendPort 8001
#>
[CmdletBinding()]
param(
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 3000
)

$PidFile = Join-Path $env:TEMP "kilo\comptable-local.pids.json"
$stopped = $false

if (Test-Path -LiteralPath $PidFile) {
    $info = Get-Content -LiteralPath $PidFile -Raw | ConvertFrom-Json
    foreach ($pidKey in @("backendPid", "frontendPid")) {
        $procId = [int]$info.$pidKey
        if ($procId -gt 0) {
            Write-Host "Arret PID $procId ($pidKey) et son arbre..."
            & taskkill /PID $procId /T /F 2>$null | Out-Null
        }
    }
    Remove-Item -LiteralPath $PidFile -Force
    $stopped = $true
    Write-Host "Fichier PID supprime : $PidFile"
}

foreach ($Port in @($BackendPort, $FrontendPort)) {
    $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)" -ErrorAction SilentlyContinue
        $isOurs = $proc -and $proc.ExecutablePath -and ($proc.ExecutablePath -match 'python|node')
        if ($isOurs -and -not $stopped) {
            Write-Host "Port $Port : arret de $($proc.Name) PID $($c.OwningProcess) ($($proc.CommandLine))"
            & taskkill /PID $c.OwningProcess /T /F 2>$null | Out-Null
            $stopped = $true
        } elseif ($proc) {
            Write-Host "Port $Port : proprietaire etranger laisse intact -> PID $($c.OwningProcess) $($proc.Name) ($($proc.CommandLine))"
            Write-Host "  Si c'est bien l'app comptable qui doit etre arretee, tuer ce PID manuellement."
        }
    }
}

if (-not $stopped) { Write-Host "Rien a arreter (aucun PID enregistre, aucun python/node sur les ports $BackendPort/$FrontendPort)." }
else { Write-Host "Arret termine." }
