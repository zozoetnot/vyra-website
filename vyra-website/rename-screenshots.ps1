# Rename screenshots to URL-safe filenames
$screenshotsDir = "C:\Users\RagBir\Downloads\VYRA-Website\vyra-website\public\media\screenshots"

Write-Host "Renaming files with spaces and special characters to URL-safe versions..." -ForegroundColor Cyan

$renameMap = @{
    "Auto Clicker.png" = "auto-clicker.png"
    "Button Mapping.png" = "button-mapping.png"
    "Device Manager.png" = "device-manager.png"
    "DPI & Sensitivity.png" = "dpi-and-sensitivity.png"
    "Fire Button.png" = "fire-button.png"
    "Macro Studio.png" = "macro-studio.png"
    "Mouse Settings.png" = "mouse-settings.png"
    "Scroll & Wheel.png" = "scroll-and-wheel.png"
    "Theme Studio.png" = "theme-studio.png"
}

foreach ($oldName in $renameMap.Keys) {
    $oldPath = Join-Path $screenshotsDir $oldName
    $newName = $renameMap[$oldName]
    $newPath = Join-Path $screenshotsDir $newName
    
    if (Test-Path $oldPath) {
        Rename-Item -Path $oldPath -NewName $newName
        Write-Host "  Renamed: $oldName -> $newName" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Files already URL-safe (no rename needed):" -ForegroundColor Cyan
Write-Host "  About.png"
Write-Host "  Dashboard.png"
Write-Host "  Performance.png"
Write-Host "  Profiles.png"
Write-Host "  Settings.png"

Write-Host ""
Write-Host "Done! All screenshots are now URL-safe." -ForegroundColor Green
