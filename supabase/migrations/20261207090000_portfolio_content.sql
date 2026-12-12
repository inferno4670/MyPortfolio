-- Portfolio content schema.
--
-- Read-only for the public site: every table has row level security enabled and
-- one SELECT policy scoped to published rows. Anonymous and authenticated roles
-- get no INSERT/UPDATE/DELETE policy, so writes stay with the service role or
-- the SQL editor until the authenticated CMS exists (see PROJECT_PLAN.md).
--
-- Apply with `supabase db push`, or paste into the Supabase SQL editor. Seed
-- published content afterwards from supabase/seed.sql.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'tech_status') then
    create type public.tech_status as enum ('Working', 'Building', 'Learning', 'Exploring');
  end if;
end;
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table if not exists public.journey_entries (
  id text primary key,
  title text not null,
  tag text not null,
  summary text not null,
  detail text[] not null default '{}'::text[],
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.principles (
  id text primary key,
  title text not null,
  body text not null,
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  index_label text not null,
  title text not null,
  discipline text not null,
  summary text not null,
  stack text[] not null default '{}'::text[],
  status text,
  links jsonb not null default '[]'::jsonb,
  architecture text not null check (architecture in ('morphix', 'auction')),
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint projects_links_is_array check (jsonb_typeof(links) = 'array')
);

create table if not exists public.project_sections (
  id text primary key,
  project_id text not null references public.projects (id) on delete cascade,
  title text not null,
  body text[] not null default '{}'::text[],
  note text,
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists project_sections_project_idx
  on public.project_sections (project_id, position);

create table if not exists public.technology_categories (
  id text primary key,
  name text not null unique,
  description text not null,
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.technologies (
  id text primary key,
  name text not null unique,
  category text not null
    references public.technology_categories (name) on update cascade,
  status public.tech_status not null default 'Learning',
  note text not null,
  project text,
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.explorations (
  id text primary key,
  label text not null,
  note text not null,
  position integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_links (
  channel text primary key
    check (channel in ('email', 'github', 'linkedin', 'resume')),
  value text,
  position integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint contact_links_email_shape check (
    channel <> 'email'
    or value is null
    or value ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  )
);

do $$
declare
  target text;
begin
  foreach target in array array[
    'journey_entries',
    'principles',
    'projects',
    'project_sections',
    'technology_categories',
    'technologies',
    'explorations',
    'contact_links'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', target);
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.touch_updated_at()',
      target
    );
  end loop;
end;
$$;

alter table public.journey_entries enable row level security;
alter table public.principles enable row level security;
alter table public.projects enable row level security;
alter table public.project_sections enable row level security;
alter table public.technology_categories enable row level security;
alter table public.technologies enable row level security;
alter table public.explorations enable row level security;
alter table public.contact_links enable row level security;

drop policy if exists journey_entries_public_read on public.journey_entries;
create policy journey_entries_public_read on public.journey_entries
  for select to anon, authenticated
  using (published);

drop policy if exists principles_public_read on public.principles;
create policy principles_public_read on public.principles
  for select to anon, authenticated
  using (published);

drop policy if exists projects_public_read on public.projects;
create policy projects_public_read on public.projects
  for select to anon, authenticated
  using (published);

drop policy if exists project_sections_public_read on public.project_sections;
create policy project_sections_public_read on public.project_sections
  for select to anon, authenticated
  using (
    published
    and exists (
      select 1
      from public.projects
      where projects.id = project_sections.project_id
        and projects.published
    )
  );

drop policy if exists technology_categories_public_read on public.technology_categories;
create policy technology_categories_public_read on public.technology_categories
  for select to anon, authenticated
  using (published);

drop policy if exists technologies_public_read on public.technologies;
create policy technologies_public_read on public.technologies
  for select to anon, authenticated
  using (published);

drop policy if exists explorations_public_read on public.explorations;
create policy explorations_public_read on public.explorations
  for select to anon, authenticated
  using (published);

drop policy if exists contact_links_public_read on public.contact_links;
create policy contact_links_public_read on public.contact_links
  for select to anon, authenticated
  using (true);

grant select on
  public.journey_entries,
  public.principles,
  public.projects,
  public.project_sections,
  public.technology_categories,
  public.technologies,
  public.explorations,
  public.contact_links
to anon, authenticated;
