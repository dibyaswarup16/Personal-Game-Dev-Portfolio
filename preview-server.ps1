$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:4173/")
$listener.Start()

$routes = @{
  "/" = "preview.html"
  "/admin/login" = "admin/login"
  "/admin/dashboard" = "admin/dashboard"
  "/projects/rush-horizon" = "projects/rush-horizon"
  "/projects/neon-grid-prototype" = "projects/neon-grid-prototype"
  "/resume-placeholder.pdf" = "resume-placeholder.pdf"
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $path = $context.Request.Url.AbsolutePath
    $relativePath = if ($routes.ContainsKey($path)) {
      $routes[$path]
    } elseif ($path.StartsWith("/projects/") -and $path.Length -gt "/projects/".Length) {
      "projects/rush-horizon"
    } else {
      $path.TrimStart("/")
    }

    $filePath = [System.IO.Path]::GetFullPath((Join-Path $root $relativePath))
    if (-not $filePath.StartsWith([System.IO.Path]::GetFullPath($root)) -or -not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
      $context.Response.StatusCode = 404
      $bytes = [System.Text.Encoding]::UTF8.GetBytes("Not found")
    } else {
      $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
      $context.Response.ContentType = switch ($extension) {
        ".pdf" { "application/pdf" }
        ".svg" { "image/svg+xml" }
        ".css" { "text/css; charset=utf-8" }
        ".js" { "text/javascript; charset=utf-8" }
        default { "text/html; charset=utf-8" }
      }
      $context.Response.Headers["Cache-Control"] = "no-store"
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
    }

    $context.Response.ContentLength64 = $bytes.Length
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $context.Response.OutputStream.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
