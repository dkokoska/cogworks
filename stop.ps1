param(
    [int]$Port = 8050
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
& (Join-Path $RootDir "manage.ps1") -Action stop -Port $Port
