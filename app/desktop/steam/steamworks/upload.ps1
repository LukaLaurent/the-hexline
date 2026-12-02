param(
  [Parameter(Mandatory = $true)][string]$AppId,
  [Parameter(Mandatory = $true)][string]$DepotId,
  [Parameter(Mandatory = $true)][string]$SteamUser,
  [string]$SteamCmd = 'C:\steamcmd\steamcmd.exe'
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $SteamCmd)) { throw "SteamCMD not found at $SteamCmd. Download it from Valve's Steamworks documentation and pass -SteamCmd." }
$build = Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..\data\steam\build\The Hexline')
if (-not (Test-Path (Join-Path $build 'The Hexline.exe'))) { throw 'Run build-steam.ps1 first.' }
$vdf = Get-Content (Join-Path $PSScriptRoot 'app_build.vdf') -Raw
$vdf = $vdf.Replace('APPID', $AppId).Replace('DEPOTID', $DepotId)
$tmp = Join-Path $PSScriptRoot ("app_build_$AppId.vdf")
Set-Content -Path $tmp -Value $vdf -Encoding ascii
& $SteamCmd +login $SteamUser +run_app_build $tmp +quit
Remove-Item $tmp -Force
