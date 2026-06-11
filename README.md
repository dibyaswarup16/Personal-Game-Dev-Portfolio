# Dibya Game Developer Portfolio

Next.js portfolio with a Supabase-backed CMS. Public pages fetch live content from
`site_content` and `projects`; admin media uploads use Supabase Storage.

## Local Setup

1. Install Node.js 20 or newer.
2. Create a Supabase project.
3. Open Supabase SQL Editor and run `supabase/schema.sql`.
4. Copy `.env.example` to `.env.local` and add the project URL and anon key from
   Supabase **Project Settings > API**.
5. Run:

```bash
npm install
npm run dev
```

If the database is empty, open **Admin > Backup Manager** and use **Restore
recovery snapshot** once. This explicitly seeds Supabase from
`data/portfolio-content.json`.

## Environment Variables

```text
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=portfolio-media
```

These values are intentionally public browser configuration. Never put a
Supabase service-role key in a `NEXT_PUBLIC_` variable.

## Deploy

### Vercel

Import the repository, use the default Next.js build settings, add all three
environment variables under **Project Settings > Environment Variables**, then
redeploy.

### Netlify

Import the repository. Use build command `npm run build` and publish directory
`.next` (Netlify normally detects Next.js automatically). Add all three variables
under **Site configuration > Environment variables**, including the Builds scope,
then trigger a new deploy.

### Cloudflare

This repository currently contains a Direct Upload Pages bundle. Rebuild it with:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File ".\build-cloudflare-pages.ps1"
```

Upload the contents of `cloudflare-deploy-ready`, or upload
the newest `cloudflare-pages-live-data-*.zip` through the Pages drag-and-drop UI. Do not upload
the repository root.

In **Workers & Pages > your project > Settings > Environment variables**, add
these variables to the Production environment:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET
```

The output includes `_worker.js`, which makes slashless routes such as
`/projects/rush-horizon` resolve correctly and exposes the Supabase-backed
`/api/projects/:slug` lookup used by the static project shell. It also exposes
`/api/cms`; the static admin writes to Supabase through that endpoint and only
shows success after the saved content is read back. The homepage and project
detail page request live data with caching disabled. Every bundle also contains
`recovery-data.json`; it is used only when the live project lookup is unavailable
or the matching database row is missing.

Cloudflare Pages settings for this Direct Upload deployment:

- Framework preset: None
- Build command: none
- Build output directory: `cloudflare-deploy-ready`
- Root directory: repository root

The Next.js source also uses `app/projects/[slug]/page.tsx`. For a future
Git-integrated full Next.js deployment, use Cloudflare Workers with OpenNext
instead of uploading `.next` directly to Pages.

Do not deploy an older `cloudflare-deploy*` folder or ZIP. Generated static
artifacts only contain the current Supabase integration after running
`build-cloudflare-pages.ps1`.

Before each deployment:

1. Download a JSON backup from **Admin > Backup Manager**.
2. Confirm the three Supabase variables exist in the production environment.
3. Run `build-cloudflare-pages.ps1` and deploy only its newest output.
4. Open `/api/cms` and `/projects/rush-horizon` after deployment.

Normal saves now upsert the submitted projects without deleting unrelated rows.
A project row is deleted only when the explicit **Delete Project** action sends
that project's id.

## Data Model

- `site_content`: singleton row `id = 'main'` containing profile, settings,
  artworks, devlogs, and certificates as JSONB.
- `projects`: one row per project, ordered by `sort_order`.
- `portfolio-media`: public Storage bucket for uploaded images and videos.

## Security Note

The existing admin login is client-side and is not strong production
authentication. The included RLS policies allow anonymous writes so the current
admin UI can save. Before sharing the admin URL broadly, migrate the login to
Supabase Auth and change write/upload policies from `anon, authenticated` to
`authenticated` with an owner/admin claim check. Public read policies can remain.

Supabase recommends RLS for all tables exposed through its browser API.
