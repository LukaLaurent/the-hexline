$ErrorActionPreference = 'Stop'
$port = 5210
if ($env:HEXLINE_PORT) { $port = [int]$env:HEXLINE_PORT }
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) {
  Add-Type -AssemblyName PresentationFramework
  [System.Windows.MessageBox]::Show('Node.js is needed to run The Hexline. Install it from nodejs.org, then try again.', 'The Hexline') | Out-Null
  exit 1
}
$busy = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if (-not $busy) {
  Start-Process -FilePath $node -ArgumentList "`"$PSScriptRoot\serve.js`" $port" -WindowStyle Hidden
  Start-Sleep -Milliseconds 700
}
Start-Process "http://localhost:$port"
