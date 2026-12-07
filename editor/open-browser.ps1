$ErrorActionPreference = 'Stop'
for ($attempt = 0; $attempt -lt 60; $attempt++) {
    try {
        $response = Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 http://127.0.0.1:4318/api/session
        if ($response.StatusCode -eq 200) {
            Start-Process 'http://127.0.0.1:4318' -WindowStyle Hidden
            exit
        }
    } catch {}
    Start-Sleep -Milliseconds 500
}
