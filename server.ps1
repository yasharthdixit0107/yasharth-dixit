param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataDir = Join-Path $root 'data'
$dataFile = Join-Path $dataDir 'appointments.json'

if (-not (Test-Path $dataDir)) {
  New-Item -ItemType Directory -Path $dataDir | Out-Null
}

if (-not (Test-Path $dataFile)) {
  '[]' | Set-Content -Encoding UTF8 $dataFile
}

function Get-ContentType([string]$path) {
  switch ([System.IO.Path]::GetExtension($path).ToLowerInvariant()) {
    '.html' { 'text/html; charset=utf-8' }
    '.js' { 'application/javascript; charset=utf-8' }
    '.css' { 'text/css; charset=utf-8' }
    '.json' { 'application/json; charset=utf-8' }
    default { 'application/octet-stream' }
  }
}

function Read-Appointments {
  if (-not (Test-Path $dataFile)) {
    return @()
  }

  $raw = Get-Content -Raw $dataFile
  if ([string]::IsNullOrWhiteSpace($raw)) {
    return @()
  }

  $parsed = $raw | ConvertFrom-Json
  if ($null -eq $parsed) {
    return @()
  }

  if ($parsed -is [System.Array]) {
    return @($parsed)
  }

  return @($parsed)
}

function Write-Appointments([object[]]$appointments) {
  $appointments | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 $dataFile
}

function Send-Response($stream, [int]$statusCode, [string]$statusText, [string]$contentType, [byte[]]$body) {
  if ($null -eq $body) {
    $body = [byte[]]::new(0)
  }

  $headers = @(
    "HTTP/1.1 $statusCode $statusText",
    "Content-Type: $contentType",
    "Content-Length: $($body.Length)",
    'Access-Control-Allow-Origin: *',
    'Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers: Content-Type',
    'Connection: close',
    '',
    ''
  ) -join "`r`n"

  $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($headers)
  $stream.Write($headerBytes, 0, $headerBytes.Length)
  if ($body.Length -gt 0) {
    $stream.Write($body, 0, $body.Length)
  }
  $stream.Flush()
}

function Send-Json($stream, [int]$statusCode, [string]$statusText, $payload) {
  $json = $payload | ConvertTo-Json -Depth 6
  $body = [System.Text.Encoding]::UTF8.GetBytes($json)
  Send-Response $stream $statusCode $statusText 'application/json; charset=utf-8' $body
}

$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()

Write-Host "Healthcare server running at http://localhost:$Port"
Write-Host 'Press Ctrl+C to stop the server.'

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()

    try {
      $client.ReceiveTimeout = 5000
      $client.SendTimeout = 5000

      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8, $false, 1024, $true)

      $requestLine = $reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        $reader.Close()
        $stream.Close()
        $client.Close()
        continue
      }

      $requestParts = $requestLine.Split(' ')
      $method = $requestParts[0].ToUpperInvariant()
      $rawPath = $requestParts[1]
      $path = ($rawPath -split '\?')[0]

      $headers = @{}
      while ($true) {
        $line = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) {
          break
        }

        $separatorIndex = $line.IndexOf(':')
        if ($separatorIndex -gt 0) {
          $headerName = $line.Substring(0, $separatorIndex).Trim().ToLowerInvariant()
          $headerValue = $line.Substring($separatorIndex + 1).Trim()
          $headers[$headerName] = $headerValue
        }
      }

      $bodyText = ''
      if ($headers.ContainsKey('content-length')) {
        $contentLength = [int]$headers['content-length']
        if ($contentLength -gt 0) {
          $buffer = New-Object char[] $contentLength
          $readCount = 0
          while ($readCount -lt $contentLength) {
            $chunk = $reader.Read($buffer, $readCount, $contentLength - $readCount)
            if ($chunk -le 0) {
              break
            }
            $readCount += $chunk
          }
          if ($readCount -gt 0) {
            $bodyText = -join $buffer[0..($readCount - 1)]
          }
        }
      }

      if ($method -eq 'OPTIONS') {
        Send-Response $stream 204 'No Content' 'text/plain; charset=utf-8' ([byte[]]::new(0))
        $reader.Close()
        $stream.Close()
        $client.Close()
        continue
      }

      if ($path -eq '/api/appointments' -and $method -eq 'GET') {
        $appointments = Read-Appointments | Sort-Object { [datetime]$_.date } -Descending
        Send-Json $stream 200 'OK' $appointments
        $reader.Close()
        $stream.Close()
        $client.Close()
        continue
      }

      if ($path -eq '/api/appointments' -and $method -eq 'POST') {
        if ([string]::IsNullOrWhiteSpace($bodyText)) {
          Send-Json $stream 400 'Bad Request' @{ error = 'Request body is required.' }
          $reader.Close()
          $stream.Close()
          $client.Close()
          continue
        }

        $payload = $bodyText | ConvertFrom-Json
        if ([string]::IsNullOrWhiteSpace($payload.patientName) -or [string]::IsNullOrWhiteSpace($payload.doctorName) -or [string]::IsNullOrWhiteSpace($payload.date) -or [string]::IsNullOrWhiteSpace($payload.slot)) {
          Send-Json $stream 400 'Bad Request' @{ error = 'patientName, doctorName, date, and slot are required.' }
          $reader.Close()
          $stream.Close()
          $client.Close()
          continue
        }

        $appointments = Read-Appointments
        $newAppointment = [pscustomobject]@{
          id = [int64]([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())
          patientName = [string]$payload.patientName
          doctorName = [string]$payload.doctorName
          date = [string]$payload.date
          slot = [string]$payload.slot
        }

        $updatedAppointments = @($newAppointment) + @($appointments)
        Write-Appointments $updatedAppointments
        Send-Json $stream 201 'Created' $newAppointment
        $reader.Close()
        $stream.Close()
        $client.Close()
        continue
      }

      if ($path -eq '/api/appointments' -and $method -eq 'DELETE') {
        Write-Appointments @()
        Send-Json $stream 200 'OK' @{ success = $true; cleared = $true }
        $reader.Close()
        $stream.Close()
        $client.Close()
        continue
      }

      if ($path -match '^/api/appointments/([^/]+)$' -and $method -eq 'DELETE') {
        $appointmentId = [uri]::UnescapeDataString($matches[1]).Trim()
        $appointments = Read-Appointments
        $remainingAppointments = @($appointments | Where-Object { ([string]$_.id).Trim() -ne $appointmentId })

        if ($remainingAppointments.Count -eq $appointments.Count) {
          Send-Json $stream 404 'Not Found' @{ error = 'Appointment not found.' }
          $reader.Close()
          $stream.Close()
          $client.Close()
          continue
        }

        Write-Appointments $remainingAppointments
        Send-Json $stream 200 'OK' @{ success = $true; deletedId = $appointmentId }
        $reader.Close()
        $stream.Close()
        $client.Close()
        continue
      }

      $relativePath = if ($path -eq '/') { 'index.html' } else { [uri]::UnescapeDataString($path.TrimStart('/')) }
      $filePath = Join-Path $root $relativePath

      if ((Test-Path $filePath) -and -not (Get-Item $filePath).PSIsContainer) {
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        Send-Response $stream 200 'OK' (Get-ContentType $filePath) $bytes
      }
      else {
        Send-Json $stream 404 'Not Found' @{ error = 'Not found.' }
      }

      $reader.Close()
      $stream.Close()
      $client.Close()
    }
    catch {
      try {
        if ($stream) {
          Send-Json $stream 500 'Internal Server Error' @{ error = $_.Exception.Message }
        }
      }
      catch {
      }
      finally {
        if ($reader) { $reader.Close() }
        if ($stream) { $stream.Close() }
        if ($client) { $client.Close() }
      }
    }
  }
}
finally {
  $listener.Stop()
}
