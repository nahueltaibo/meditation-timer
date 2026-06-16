param(
  [int]$StartPort = 8081,
  [int]$EndPort = 8090
)

$ErrorActionPreference = 'Stop'

function Test-PortInUse {
  param(
    [int]$Port
  )

  if (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue) {
    return $null -ne (Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1)
  }

  $listener = $null

  try {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
    $listener.Start()
    return $false
  }
  catch [System.Net.Sockets.SocketException] {
    return $true
  }
  finally {
    if ($null -ne $listener) {
      $listener.Stop()
    }
  }
}

if ($EndPort -lt $StartPort) {
  throw "EndPort must be greater than or equal to StartPort."
}

$portCandidates = $StartPort..$EndPort

$selectedPort = $portCandidates | Where-Object { -not (Test-PortInUse -Port $_) } | Select-Object -First 1

if ($null -eq $selectedPort) {
  throw "No free Expo dev-server port found in range $StartPort-$EndPort."
}

$scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDirectory

Write-Host "Using Expo dev-server port $selectedPort"

Push-Location $repoRoot

try {
  npx expo run:android --port $selectedPort
}
finally {
  Pop-Location
}