$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$targets = @(
  (Join-Path $root "cloudflare-deploy"),
  (Join-Path $root "cloudflare-deploy-ready")
)

foreach ($target in $targets) {
  Copy-Item -LiteralPath (Join-Path $root "offline-src\home.html") -Destination (Join-Path $target "index.html") -Force
  Copy-Item -LiteralPath (Join-Path $root "offline-src\admin-dashboard.html") -Destination (Join-Path $target "admin\dashboard\index.html") -Force
  Copy-Item -LiteralPath (Join-Path $root "offline-src\admin-login.html") -Destination (Join-Path $target "admin\login\index.html") -Force
  Copy-Item -LiteralPath (Join-Path $root "offline-src\project.html") -Destination (Join-Path $target "projects\rush-horizon\index.html") -Force
  Copy-Item -LiteralPath (Join-Path $root "offline-src\project.html") -Destination (Join-Path $target "projects\neon-grid-prototype\index.html") -Force
  Copy-Item -LiteralPath (Join-Path $root "public\_worker.js") -Destination (Join-Path $target "_worker.js") -Force
  Copy-Item -LiteralPath (Join-Path $root "public\_redirects") -Destination (Join-Path $target "_redirects") -Force
  Copy-Item -LiteralPath (Join-Path $root "data\portfolio-content.json") -Destination (Join-Path $target "recovery-data.json") -Force
}

$zipName = "cloudflare-pages-live-data-{0}.zip" -f (Get-Date -Format "yyyyMMdd-HHmmss")
$zipPath = Join-Path $root $zipName
Compress-Archive -Path (Join-Path $root "cloudflare-deploy-ready\*") -DestinationPath $zipPath -CompressionLevel Optimal

Write-Output "Cloudflare Pages output rebuilt: $zipPath"
