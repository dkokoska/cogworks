param(
    [int]$Port = 8050,
    [switch]$Open
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
& (Join-Path $RootDir "manage.ps1") -Action restart -Port $Port -Open:$Open
