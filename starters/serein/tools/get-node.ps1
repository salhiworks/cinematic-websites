# Gets Node.js for this project only (into tools\node), when the computer has none.
# Nothing is installed on the computer itself.
# Usage: powershell -ExecutionPolicy Bypass -File tools\get-node.ps1
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
$v = 'v24.24.0'; $here = Split-Path -Parent $MyInvocation.MyCommand.Path; $node = Join-Path $here 'node'
if (Test-Path (Join-Path $node 'node.exe')) { "Ready: $(Join-Path $node 'node.exe')"; exit 0 }
$a = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
$name = "node-$v-win-$a"; $t = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid()); New-Item -ItemType Directory $t | Out-Null
try {
  "Getting Node.js $v from nodejs.org (about 35 MB)..."
  $zip = Join-Path $t "$name.zip"
  Invoke-WebRequest -UseBasicParsing "https://nodejs.org/dist/$v/$name.zip" -OutFile $zip
  $sums = (Invoke-WebRequest -UseBasicParsing "https://nodejs.org/dist/$v/SHASUMS256.txt").Content
  if ($sums -is [byte[]]) { $sums = [Text.Encoding]::UTF8.GetString($sums) }
  $want = (($sums -split "`n") | Where-Object { $_.Trim().EndsWith(" $name.zip") }) -split '\s+' | Select-Object -First 1
  if (-not $want -or (Get-FileHash $zip -Algorithm SHA256).Hash -ne $want) { throw 'The download is damaged. Run this again.' }
  Expand-Archive $zip -DestinationPath $t
  Move-Item (Join-Path $t $name) $node
  "Ready: $(Join-Path $node 'node.exe')"
} finally { Remove-Item -Recurse -Force $t -ErrorAction SilentlyContinue }
