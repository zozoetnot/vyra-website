# Rename screenshots to URL-safe filenames and generate WebP variants
$ screenshotsDir = "C:\Users\RagBir\Downloads\VYRA-Website\vyra-website\public\media\screenshots"
$webpDir = "C:\Users\RagBir\Downloads\VYRA-Website\vyra-website\public\media\screenshots-webp"

# Create WebP output directory
New-Item -ItemType Directory -Path $webpDir -Force | Out-Null

# Rename mapping (URL-safe)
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

Write-Host "Renaming files to URL-safe versions..." -ForegroundColor Cyan

foreach ($oldName in $renameMap.Keys) {
    $oldPath = Join-Path $screenshotsDir $oldName
    $newName = $renameMap[$oldName]
    $newPath = Join-Path $screenshotsDir $newName
    
    if (Test-Path $oldPath) {
        Rename-Item -Path $oldPath -NewName $newName
        Write-Host "  Renamed: $oldName -> $newName" -ForegroundColor Green
        
        # Generate WebP variant if imagick is available
        if (Get-Command "magick" -ErrorAction SilentlyContinue) {
            $webpPath = Join-Path $webpDir "$([System.IO.Path]::GetFileNameWithoutExtension($newName)).webp"
            magick convert $newPath -quality 85 -define webp:lossless=true $webpPath
            Write-Host "  Generated: $([System.IO.Path]::GetFileName($webpPath))" -ForegroundColor Yellow
        }
    }
}

Write-Host "`nAlready URL-safe files (no rename needed):" -ForegroundColor Cyan
Get-ChildItem $screenshotsDir -File | Where-Object { $_.Extension -eq '.png' } | ForEach-Object {
    $webpPath = Join-Path $webpDir "$($_.BaseName).webp"
    
    if (Get-Command "magick" -ErrorAction SilentlyContinue) {
        magick convert $_.FullName -quality 85 -define webp:lossless=true $webpPath
        Write-Host "  Generated: $([System.IO.Path]::GetFileName($webpPath))" -ForegroundColor Yellow
    }
}

Write-Host "`nDone! Files renamed and WebP variants generated." -ForegroundColor Green
