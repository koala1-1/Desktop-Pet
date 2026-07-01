$ErrorActionPreference = "Stop"

$projectDir = $PSScriptRoot
$target = Join-Path $projectDir "start-desktop-pet.cmd"

if (-not (Test-Path -LiteralPath $target)) {
  throw "Cannot find start script: $target"
}

$desktop = [Environment]::GetFolderPath("Desktop")
$shortcutBaseName = "$([char]0x542F)$([char]0x52A8)$([char]0x684C)$([char]0x9762)$([char]0x5BA0)$([char]0x7269)"
$shortcutPath = Join-Path $desktop "$shortcutBaseName.lnk"
$legacyBatPath = Join-Path $desktop "$shortcutBaseName.bat"

$shell = New-Object -ComObject WScript.Shell

if (Test-Path -LiteralPath $legacyBatPath) {
  Remove-Item -LiteralPath $legacyBatPath -Force
}

Get-ChildItem -LiteralPath $desktop -Filter "*.lnk" -File | ForEach-Object {
  try {
    $existing = $shell.CreateShortcut($_.FullName)
    if ($existing.TargetPath -eq $target -and $_.FullName -ne $shortcutPath) {
      Remove-Item -LiteralPath $_.FullName -Force
    }
  } catch {
    # Ignore unreadable shortcuts.
  }
}

$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $target
$shortcut.WorkingDirectory = $projectDir
$shortcut.Description = "Start Facai desktop pet"

$electronIcon = Join-Path $projectDir "node_modules\electron\dist\electron.exe"
if (Test-Path -LiteralPath $electronIcon) {
  $shortcut.IconLocation = "$electronIcon,0"
}

$shortcut.Save()

Write-Host "Desktop shortcut created:"
Write-Host $shortcutPath
