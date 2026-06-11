create table if not exists public.site_content (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  slug text not null unique,
  data jsonb not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists projects_sort_order_idx on public.projects (sort_order);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'projects_slug_not_blank'
      and conrelid = 'public.projects'::regclass
  ) then
    alter table public.projects
      add constraint projects_slug_not_blank check (length(btrim(slug)) > 0);
  end if;
end
$$;

alter table public.site_content enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
on public.site_content for select
to anon, authenticated
using (true);

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
on public.projects for select
to anon, authenticated
using (true);

-- The current admin gate is client-side. These policies preserve that behavior
-- while moving persistence to Supabase. Replace them with authenticated-only
-- policies when Supabase Auth is added.
drop policy if exists "Admin client can insert site content" on public.site_content;
create policy "Admin client can insert site content"
on public.site_content for insert
to anon, authenticated
with check (true);

drop policy if exists "Admin client can update site content" on public.site_content;
create policy "Admin client can update site content"
on public.site_content for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "Admin client can manage projects" on public.projects;
create policy "Admin client can manage projects"
on public.projects for all
to anon, authenticated
using (true)
with check (true);

insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
on storage.objects for select
to public
using (bucket_id = 'portfolio-media');

drop policy if exists "Admin client can upload portfolio media" on storage.objects;
create policy "Admin client can upload portfolio media"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'portfolio-media');
