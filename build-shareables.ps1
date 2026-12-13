param(
    [string]$App = "all"
)

$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$ExportsDir = Join-Path $RootDir "exports"
$PythonExe = Join-Path $BackendDir ".venv\Scripts\python.exe"
$GeneratorScript = Join-Path $BackendDir "scripts\build_shareables.py"

if (!(Test-Path $ExportsDir)) {
    New-Item -ItemType Directory -Path $ExportsDir -Force | Out-Null
}

Write-Host "1/4 Generating embeddedData.json & Playbooks..." -ForegroundColor Cyan
& $PythonExe $GeneratorScript
if ($LASTEXITCODE -ne 0) {
    throw "build_shareables.py failed with exit code $LASTEXITCODE."
}

function Invoke-PortableBuild {
    param([string]$SingleAppId, [string]$OutFilename)
    $prevSingle = $env:VITE_SINGLE_APP
    try {
        $env:VITE_SINGLE_APP = $SingleAppId
        & npm.cmd run build:portable
        if ($LASTEXITCODE -ne 0) {
            throw "Portable build failed for '$OutFilename' with exit code $LASTEXITCODE."
        }
        $built = Join-Path $ExportsDir "portable_build\index.html"
        $dest = Join-Path $ExportsDir $OutFilename
        Copy-Item -Path $built -Destination $dest -Force
        Remove-Item -Path (Join-Path $ExportsDir "portable_build") -Recurse -Force -ErrorAction SilentlyContinue
    } finally {
        $env:VITE_SINGLE_APP = $prevSingle
    }
}

Push-Location $FrontendDir
try {
    if ($App -eq "all") {
        Write-Host "2/4 Building full-suite portable HTML (exports/cogworks-suite-portable.html)..." -ForegroundColor Cyan
        Invoke-PortableBuild -SingleAppId "" -OutFilename "cogworks-suite-portable.html"

        Write-Host "3/4 Building single-factory portable HTMLs (35 factories)..." -ForegroundColor Cyan
        foreach ($fid in @("orgo", "genchem", "biochem", "culinary", "physics", "quantum", "cyber", "ml", "llm", "agents", "inkwell", "cissp", "deepdive", "distiller", "decision", "mathlab", "feynman", "gamedesign", "gameeng", "linalg", "probstats", "networking", "algebra", "calculus", "systems", "cellbio", "algorithms", "economics", "rhetoric", "cogpsych", "logic", "music", "astro", "geopolitics", "religion")) {
            Invoke-PortableBuild -SingleAppId $fid -OutFilename "${fid}-portable.html"
        }
    } else {
        Write-Host "2/4 Skipping suite build..." -ForegroundColor DarkGray
        Write-Host "3/4 Building single-factory portable HTML (exports/${App}-portable.html)..." -ForegroundColor Cyan
        Invoke-PortableBuild -SingleAppId $App -OutFilename "${App}-portable.html"
    }

    Write-Host "4/4 Rebuilding production server bundle (frontend/dist)..." -ForegroundColor Cyan
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) {
        throw "Standard frontend build failed with exit code $LASTEXITCODE."
    }
} finally {
    Pop-Location
}

Write-Host ""
Write-Host "Shareables ready in ${ExportsDir}:" -ForegroundColor Green
Get-ChildItem $ExportsDir | ForEach-Object {
    Write-Host ("  - {0} ({1:N0} KB)" -f $_.Name, ($_.Length / 1KB)) -ForegroundColor White
}
