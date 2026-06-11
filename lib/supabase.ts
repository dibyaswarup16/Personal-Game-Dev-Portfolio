import { defaultCmsContent, normalizeCmsContent, type CmsContent, type CmsProject } from "@/lib/cms";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const storageBucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "portfolio-media";

type SiteContentRow = {
  content: Omit<CmsContent, "projects">;
};

type ProjectRow = {
  data: CmsProject;
};

type ProjectWriteRow = {
  id: string;
  slug: string;
  data: CmsProject;
  sort_order: number;
};

function getConfig() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return { supabaseUrl, supabaseAnonKey };
}

async function supabaseFetch(path: string, init: RequestInit = {}) {
  const config = getConfig();
  const headers = new Headers(init.headers);
  headers.set("apikey", config.supabaseAnonKey);
  headers.set("Authorization", `Bearer ${config.supabaseAnonKey}`);
  headers.set("Content-Type", "application/json");
  const response = await fetch(`${config.supabaseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(details || `Supabase request failed with status ${response.status}.`);
  }

  return response;
}

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export async function fetchCmsContent(): Promise<CmsContent> {
  const [siteResponse, projectsResponse] = await Promise.all([
    supabaseFetch("/rest/v1/site_content?id=eq.main&select=content"),
    supabaseFetch("/rest/v1/projects?select=data&order=sort_order.asc")
  ]);
  const siteRows = (await siteResponse.json()) as SiteContentRow[];
  const projectRows = (await projectsResponse.json()) as ProjectRow[];

  if (!siteRows[0]) {
    return defaultCmsContent;
  }

  return normalizeCmsContent({
    ...siteRows[0].content,
    projects: projectRows.map((row) => row.data)
  });
}

export async function fetchProjectBySlug(slug: string): Promise<CmsProject | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  const response = await supabaseFetch(
    `/rest/v1/projects?slug=eq.${encodeURIComponent(normalizedSlug)}&select=data&limit=1`
  );
  const rows = (await response.json()) as ProjectRow[];
  return rows[0]?.data ?? null;
}

export async function persistCmsContent(
  content: CmsContent,
  options: { deletedProjectIds?: string[] } = {}
): Promise<CmsContent> {
  const normalized = normalizeCmsContent(content);
  const slugs = normalized.projects.map((project) => project.slug);
  if (slugs.some((slug) => !slug)) {
    throw new Error("Every project must have a non-empty slug.");
  }
  if (new Set(slugs).size !== slugs.length) {
    throw new Error("Every project slug must be unique.");
  }

  const { projects, ...siteContent } = normalized;
  await supabaseFetch("/rest/v1/site_content?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({
      id: "main",
      content: siteContent,
      updated_at: new Date().toISOString()
    })
  });

  if (projects.length) {
    const projectResponse = await supabaseFetch("/rest/v1/projects?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(
        projects.map((project, sortOrder) => ({
          id: project.id,
          slug: project.slug,
          data: project,
          sort_order: sortOrder,
          updated_at: new Date().toISOString()
        }))
      )
    });
    const savedRows = (await projectResponse.json()) as ProjectWriteRow[];
    if (savedRows.length !== projects.length) {
      throw new Error("Supabase did not return every saved project.");
  }

  const deletedProjectIds = [...new Set(options.deletedProjectIds || [])].filter(Boolean);
  if (deletedProjectIds.length) {
    await supabaseFetch(
      `/rest/v1/projects?id=in.(${deletedProjectIds.map((id) => encodeURIComponent(id)).join(",")})`,
      {
        method: "DELETE",
        headers: { Prefer: "return=minimal" }
      }
    );
  }

  return fetchCmsContent();
}

export async function uploadCmsFile(file: File, folder: "images" | "videos") {
  const config = getConfig();
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
  const objectPath = `${folder}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
  const response = await fetch(
    `${config.supabaseUrl}/storage/v1/object/${encodeURIComponent(storageBucket)}/${objectPath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    {
      method: "POST",
      headers: {
        apikey: config.supabaseAnonKey,
        Authorization: `Bearer ${config.supabaseAnonKey}`,
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "false"
      },
      body: file
    }
  );

  if (!response.ok) {
    const details = await response.text();
    throw new Error(details || "Supabase Storage upload failed.");
  }

  return `${config.supabaseUrl}/storage/v1/object/public/${encodeURIComponent(storageBucket)}/${objectPath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
