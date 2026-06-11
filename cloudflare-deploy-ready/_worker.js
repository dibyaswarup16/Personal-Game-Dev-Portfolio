function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

async function fetchProject(slug, env) {
  const endpoint = supabaseEndpoint(env, "projects");
  endpoint.searchParams.set("slug", `eq.${slug}`);
  endpoint.searchParams.set("select", "data");
  endpoint.searchParams.set("limit", "1");
  const response = await supabaseRequest(endpoint, env);

  if (!response.ok) {
    return json({ error: (await response.text()) || "Supabase project lookup failed." }, response.status);
  }

  const rows = await response.json();
  return rows[0]?.data ? json(rows[0].data) : json({ error: "Project not found" }, 404);
}

function supabaseConfig(env) {
  const url = String(env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured in Cloudflare Pages.");
  }
  return { url, key };
}

function supabaseEndpoint(env, table) {
  const { url } = supabaseConfig(env);
  return new URL(`${url}/rest/v1/${table}`);
}

function supabaseRequest(endpoint, env, init = {}) {
  const { key } = supabaseConfig(env);
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Authorization", `Bearer ${key}`);
  if (init.body) {
    headers.set("content-type", "application/json");
  }
  return fetch(endpoint, { ...init, headers, cache: "no-store" });
}

function makeSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeProjects(projects) {
  const used = new Set();
  return (Array.isArray(projects) ? projects : []).map((project, index) => {
    const id = String(project.id || `project-${Date.now()}-${index}`);
    const base = makeSlug(project.slug || project.title || id) || `project-${index + 1}`;
    let slug = base;
    let suffix = 2;
    while (used.has(slug)) {
      slug = `${base}-${suffix++}`;
    }
    used.add(slug);
    return { ...project, id, slug };
  });
}

async function fetchCms(env) {
  const siteEndpoint = supabaseEndpoint(env, "site_content");
  siteEndpoint.searchParams.set("id", "eq.main");
  siteEndpoint.searchParams.set("select", "content");
  const projectsEndpoint = supabaseEndpoint(env, "projects");
  projectsEndpoint.searchParams.set("select", "data");
  projectsEndpoint.searchParams.set("order", "sort_order.asc");

  const [siteResponse, projectsResponse] = await Promise.all([
    supabaseRequest(siteEndpoint, env),
    supabaseRequest(projectsEndpoint, env)
  ]);
  if (!siteResponse.ok || !projectsResponse.ok) {
    const details = !siteResponse.ok ? await siteResponse.text() : await projectsResponse.text();
    throw new Error(details || "Supabase CMS lookup failed.");
  }

  const siteRows = await siteResponse.json();
  const projectRows = await projectsResponse.json();
  return {
    ...(siteRows[0]?.content || {}),
    projects: projectRows.map((row) => row.data)
  };
}

async function saveCms(request, env) {
  const requestUrl = new URL(request.url);
  const input = await request.json();
  const projects = normalizeProjects(input.projects);
  const { projects: ignoredProjects, ...siteContent } = input;
  const now = new Date().toISOString();

  const siteEndpoint = supabaseEndpoint(env, "site_content");
  siteEndpoint.searchParams.set("on_conflict", "id");
  const siteResponse = await supabaseRequest(siteEndpoint, env, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({ id: "main", content: siteContent, updated_at: now })
  });
  if (!siteResponse.ok) {
    throw new Error((await siteResponse.text()) || "Site content update failed.");
  }

  if (projects.length) {
    const projectsEndpoint = supabaseEndpoint(env, "projects");
    projectsEndpoint.searchParams.set("on_conflict", "id");
    const projectResponse = await supabaseRequest(projectsEndpoint, env, {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(projects.map((project, sortOrder) => ({
        id: project.id,
        slug: project.slug,
        data: project,
        sort_order: sortOrder,
        updated_at: now
      })))
    });
    if (!projectResponse.ok) {
      throw new Error((await projectResponse.text()) || "Project update failed.");
    }
    const savedRows = await projectResponse.json();
    if (savedRows.length !== projects.length) {
      throw new Error("Supabase did not return every saved project.");
    }
  }

  const deletedProjectId = requestUrl.searchParams.get("deleted_project_id");
  if (deletedProjectId) {
    const deleteEndpoint = supabaseEndpoint(env, "projects");
    deleteEndpoint.searchParams.set("id", `eq.${deletedProjectId}`);
    const deleteResponse = await supabaseRequest(deleteEndpoint, env, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" }
    });
    if (!deleteResponse.ok) {
      throw new Error((await deleteResponse.text()) || "The selected project could not be deleted.");
    }
  }

  return json(await fetchCms(env));
}

function servePrettyAsset(request, env, pathname) {
  const assetUrl = new URL(request.url);
  assetUrl.pathname = pathname;
  return env.ASSETS.fetch(new Request(assetUrl, request));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/cms" && request.method === "GET") {
        return json(await fetchCms(env));
      }
      if (url.pathname === "/api/cms" && request.method === "PUT") {
        return saveCms(request, env);
      }

      const apiMatch = url.pathname.match(/^\/api\/projects\/([^/]+)\/?$/);
      if (apiMatch && request.method === "GET") {
        return fetchProject(decodeURIComponent(apiMatch[1]), env);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected CMS error.";
      return json({ error: message }, message.includes("environment variables") ? 503 : 500);
    }

    const projectMatch = url.pathname.match(/^\/projects\/([^/]+)\/?$/);
    if (projectMatch) {
      const requestedAsset = await servePrettyAsset(request, env, `/projects/${projectMatch[1]}/`);
      if (requestedAsset.status !== 404) {
        return requestedAsset;
      }

      return servePrettyAsset(request, env, "/projects/rush-horizon/");
    }

    const fixedRoutes = new Map([
      ["/admin", "/admin/login/"],
      ["/admin/login", "/admin/login/"],
      ["/admin/dashboard", "/admin/dashboard/"]
    ]);
    if (fixedRoutes.has(url.pathname)) {
      return servePrettyAsset(request, env, fixedRoutes.get(url.pathname));
    }

    return env.ASSETS.fetch(request);
  }
};
