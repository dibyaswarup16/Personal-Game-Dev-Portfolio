$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$sourceRoot = Join-Path $root "offline-src"
$outputPath = Join-Path $root "preview.html"

function Read-Page([string]$relativePath) {
  return [System.IO.File]::ReadAllText((Join-Path $sourceRoot $relativePath))
}

function Add-OfflineLinkBridge([string]$html) {
  $bridge = @'
<script>
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.startsWith("#") && href.length > 1) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    if (href === "/" || href.startsWith("/admin/") || href.startsWith("/projects/") || href.startsWith("/#")) {
      event.preventDefault();
      parent.__offlineNavigate(href);
    }
  });
</script>
'@
  return $html.Replace("</body>", "$bridge</body>")
}

function Encode-Page([string]$html) {
  return [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($html))
}

$homePage = Add-OfflineLinkBridge (Read-Page "home.html")
$loginPage = Add-OfflineLinkBridge (Read-Page "admin-login.html")
$dashboardPage = Add-OfflineLinkBridge (Read-Page "admin-dashboard.html")
$projectPage = Add-OfflineLinkBridge (Read-Page "project.html")

$loginPage = $loginPage.Replace('location.href = DASHBOARD_URL;', 'parent.__offlineNavigate(DASHBOARD_URL);')
$dashboardPage = $dashboardPage.Replace('location.replace(LOGIN_URL);', 'parent.__offlineNavigate(LOGIN_URL);')
$dashboardPage = $dashboardPage.Replace('location.href = LOGIN_URL;', 'parent.__offlineNavigate(LOGIN_URL);')
$projectPage = $projectPage.Replace('const slug = location.pathname.split("/").pop();', 'const slug = parent.__offlineRouteSlug();')

$home64 = Encode-Page $homePage
$login64 = Encode-Page $loginPage
$dashboard64 = Encode-Page $dashboardPage
$project64 = Encode-Page $projectPage

$shell = @"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta http-equiv="Cache-Control" content="no-store" />
    <link rel="icon" href="dsm-favicon.svg" type="image/svg+xml" />
    <title>Dibya Swarup Mohalik Portfolio</title>
    <style>
      html, body, iframe { width: 100%; height: 100%; margin: 0; border: 0; background: #080a0f; }
      body { overflow: hidden; }
      iframe { display: block; }
    </style>
  </head>
  <body>
    <iframe id="offlinePage" title="Portfolio"></iframe>
    <script>
      const pages = {
        home: "$home64",
        login: "$login64",
        dashboard: "$dashboard64",
        project: "$project64"
      };
      const frame = document.getElementById("offlinePage");
      let currentSlug = "";

      function decodePage(value) {
        const bytes = Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
        return new TextDecoder().decode(bytes);
      }

      function parseRoute() {
        const route = location.hash.replace(/^#\/?/, "");
        if (route === "admin/login") return { page: "login" };
        if (route === "admin/dashboard") return { page: "dashboard" };
        if (route.startsWith("projects/")) return { page: "project", slug: route.slice("projects/".length) };
        if (route === "home/projects") return { page: "home", section: "projects" };
        return { page: "home" };
      }

      function renderRoute() {
        const route = parseRoute();
        currentSlug = route.slug || "";
        frame.onload = () => {
          const title = frame.contentDocument && frame.contentDocument.title;
          if (title) document.title = title;
          if (route.section) {
            requestAnimationFrame(() => frame.contentDocument.getElementById(route.section)?.scrollIntoView());
          }
        };
        frame.srcdoc = decodePage(pages[route.page]);
      }

      window.__offlineRouteSlug = () => currentSlug;
      window.__offlineNavigate = (href) => {
        if (href === "/" || href === "") {
          location.hash = "/";
          return;
        }
        if (href === "/#projects") {
          location.hash = "/home/projects";
          return;
        }
        location.hash = href.replace(/^\/+/, "/");
      };

      addEventListener("hashchange", renderRoute);
      if (!location.hash) location.hash = "/";
      else renderRoute();
    </script>
  </body>
</html>
"@

[System.IO.File]::WriteAllText($outputPath, $shell, [Text.UTF8Encoding]::new($false))
Write-Output "Offline preview built: $outputPath"
