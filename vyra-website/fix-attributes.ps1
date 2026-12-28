# Fix remaining HTML attribute issues in index.html
$content = Get-Content 'C:\Users\RagBir\Downloads\VYRA-Website\vyra-website\index.html' -Raw

# Fix unquoted data-8b attributes
$content = $content -replace 'data-8b="reveal>', 'data-8b="reveal">'
$content = $content -replace 'data-8b="parallax>', 'data-8b="parallax">'
$content = $content -replace 'data-8b="grid-2>', 'data-8b="grid-2">'
$content = $content -replace 'data-8b="grid-3>', 'data-8b="grid-3">'
$content = $content -replace 'data-8b="grid-4>', 'data-8b="grid-4">'
$content = $content -replace 'data-8b="grid-5>', 'data-8b="grid-5">'
$content = $content -replace 'data-8b="modules-track>', 'data-8b="modules-track">'
$content = $content -replace 'data-8b="modules>', 'data-8b="modules">'
$content = $content -replace 'data-8b="testimonial-card>', 'data-8b="testimonial-card">'
$content = $content -replace 'data-8b="faq-grid>', 'data-8b="faq-grid">'
$content = $content -replace 'data-8b="releases>', 'data-8b="releases">'
$content = $content -replace 'data-8b="release-card>', 'data-8b="release-card">'
$content = $content -replace 'data-8b="changelog>', 'data-8b="changelog">'

# Fix missing closing quotes in data-8b="stagger-N>
$content = $content -replace 'data-8b="stagger-1>', 'data-8b="stagger-1">'
$content = $content -replace 'data-8b="stagger-2>', 'data-8b="stagger-2">'
$content = $content -replace 'data-8b="stagger-3>', 'data-8b="stagger-3">'
$content = $content -replace 'data-8b="stagger-4>', 'data-8b="stagger-4">'
$content = $content -replace 'data-8b="stagger-5>', 'data-8b="stagger-5">'

# Fix missing closing quotes in data-8b="control-item>
$content = $content -replace 'data-8b="control-item>', 'data-8b="control-item">'

# Fix hero-video-container missing quote
$content = $content -replace 'data-8b="hero-video-container>', 'data-8b="hero-video-container">'

# Fix hero-video missing quote
$content = $content -replace 'data-8b="hero-video>', 'data-8b="hero-video">'

# Fix modules-track missing quote
$content = $content -replace 'data-8b="modules-track>', 'data-8b="modules-track">'

# Save the fixed file
$content | Set-Content 'C:\Users\RagBir\Downloads\VYRA-Website\vyra-website\index.html' -NoNewline

Write-Host "Fixed HTML attribute issues in index.html" -ForegroundColor Green
