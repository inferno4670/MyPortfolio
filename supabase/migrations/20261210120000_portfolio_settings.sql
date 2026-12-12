-- Editable site settings and media storage.
--
-- One key/value row per settings group (identity, hero, copy, appearance), so
-- the appearance and copy of the site can be changed without a migration.
-- The public site reads with the publishable key: SELECT is allowed, writes are
-- not. The admin editor writes with the service role key on the server only.
--
-- Also adds an optional image to projects and a public `media` bucket for
-- uploaded logos and images.

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists set_updated_at on public.site_settings;
create trigger set_updated_at before update on public.site_settings
  for each row execute function public.touch_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated
  using (true);

grant select on public.site_settings to anon, authenticated;

alter table public.projects add column if not exists image text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');
