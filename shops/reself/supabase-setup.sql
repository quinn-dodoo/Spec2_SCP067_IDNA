-- Public shared RESELF gallery for GitHub Pages.
-- Run this in the Supabase SQL Editor before enabling the browser client.

create table if not exists public.shared_identities (
  id text primary key,
  name text not null check (char_length(name) between 1 and 40),
  saved_at timestamptz not null default now(),
  image_path text not null
);

alter table public.shared_identities enable row level security;
grant select, insert on public.shared_identities to anon, authenticated;

drop policy if exists "Anyone can view shared identities" on public.shared_identities;
create policy "Anyone can view shared identities"
  on public.shared_identities for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can add shared identities" on public.shared_identities;
create policy "Anyone can add shared identities"
  on public.shared_identities for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 40
    and image_path in (id || '.webp', id || '.png')
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shared-identities', 'shared-identities', true, 5242880, array['image/webp', 'image/png'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can upload shared identity art" on storage.objects;
create policy "Anyone can upload shared identity art"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'shared-identities'
    and name ~ '^[a-zA-Z0-9-]+\.(webp|png)$'
  );
