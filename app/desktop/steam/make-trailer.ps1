$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')
$t = Join-Path $root 'data\steam\build\trailer'
$out = Join-Path $root 'data\steam\store\trailer\the-hexline-trailer.mp4'
New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
$plan = @(
  '1920|1080|30|16000',
  "img|$t\c0-title.png|120|20|15|1|1.04",
  "seq|$t\s1-build|10|8",
  "seq|$t\s2-branches|8|8",
  "img|$t\c5-sectors.png|120|10|10|1|1.06",
  "seq|$t\s3-boss|10|8",
  "img|$t\c6-research.png|120|10|10|1.05|1",
  "seq|$t\s4-endless|10|10",
  "img|$t\c9-end.png|135|15|30|1|1"
)
$planFile = Join-Path $t 'plan.txt'
Set-Content -Path $planFile -Value $plan -Encoding ascii
Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot 'Mp4.cs') -ReferencedAssemblies System.Drawing
$r = [Mp4]::Compose($planFile, $out, (Join-Path $t 'music.pcm'))
Write-Host "Trailer: $out ($r, $([math]::Round((Get-Item $out).Length / 1MB, 1)) MB)"
