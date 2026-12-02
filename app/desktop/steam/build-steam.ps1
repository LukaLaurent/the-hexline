$ErrorActionPreference = 'Stop'
$desk = Split-Path $PSScriptRoot -Parent
$root = Resolve-Path (Join-Path $desk '..\..')
$runtime = Join-Path $desk 'runtime'
$pkg = Get-Content (Join-Path $desk 'package.json') -Raw | ConvertFrom-Json
$ver = $pkg.version
$work = Join-Path $root 'data\steam'
$out = Join-Path $work 'build\The Hexline'
$iconDir = Join-Path $work 'build\icon'
if (-not (Test-Path (Join-Path $runtime 'electron.exe'))) { throw "Electron runtime missing in $runtime" }

Get-Process 'The Hexline' -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$out*" } | Stop-Process -Force
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Force $out, $iconDir | Out-Null

Copy-Item (Join-Path $runtime '*') $out -Recurse -Force
Remove-Item (Join-Path $out 'resources\default_app.asar') -Force -ErrorAction SilentlyContinue
Get-ChildItem (Join-Path $out 'locales') -Filter *.pak | Where-Object { $_.Name -notin @('en-US.pak', 'en-GB.pak', 'fr.pak') } | Remove-Item -Force
Rename-Item (Join-Path $out 'electron.exe') 'The Hexline.exe'

$appOut = Join-Path $out 'resources\app'
New-Item -ItemType Directory -Force $appOut | Out-Null
foreach ($f in 'main.js', 'preload.js', 'offline.html', 'offline.js', 'icon.png', 'package.json') { Copy-Item (Join-Path $desk $f) $appOut }

Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile((Join-Path $root 'app\assets\icons\icon-512.png'))
$sizes = 16, 20, 24, 32, 40, 48, 64, 96, 128, 256
$pngs = @()
foreach ($s in $sizes) {
  $bmp = New-Object System.Drawing.Bitmap $s, $s
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.DrawImage($src, 0, 0, $s, $s)
  $g.Dispose()
  $p = Join-Path $iconDir "icon-$s.png"
  $bmp.Save($p, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  $pngs += $p
}
$src.Dispose()

Add-Type -Path (Join-Path $PSScriptRoot 'ResEdit.cs')
$ico = Join-Path $work 'build\the-hexline.ico'
[ResEdit]::WriteIco($ico, [string[]]$pngs, [int[]]$sizes)
$exe = Join-Path $out 'The Hexline.exe'
[ResEdit]::Apply($exe, [string[]]$pngs, [int[]]$sizes, "$ver.0", 'The Hexline', 'Novafox', "(c) $((Get-Date).Year) Novafox", 'The Hexline.exe')

$size = (Get-ChildItem $out -Recurse -File | Measure-Object Length -Sum).Sum / 1MB
Write-Host ("Steam build ready: {0} ({1:N0} MB, version {2})" -f $out, $size, $ver)
Write-Host "Icon file: $ico"
