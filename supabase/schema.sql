-- Dic2nary — Esquema SQL para Supabase (Postgres + Storage + Realtime)
-- Aplicado al proyecto dic2nary (uwajaujgbipyiybnknwt)

create table if not exists public.dic2nary_spaces (
  id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.dic2nary_spaces to anon, authenticated;

alter table public.dic2nary_spaces enable row level security;

drop policy if exists "dic2nary_spaces_select" on public.dic2nary_spaces;
create policy "dic2nary_spaces_select"
  on public.dic2nary_spaces
  for select
  to anon, authenticated
  using (true);

drop policy if exists "dic2nary_spaces_insert" on public.dic2nary_spaces;
create policy "dic2nary_spaces_insert"
  on public.dic2nary_spaces
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "dic2nary_spaces_update" on public.dic2nary_spaces;
create policy "dic2nary_spaces_update"
  on public.dic2nary_spaces
  for update
  to anon, authenticated
  using (true)
  with check (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'dic2nary_spaces'
  ) then
    alter publication supabase_realtime add table public.dic2nary_spaces;
  end if;
end $$;

insert into storage.buckets (id, name, public)
values ('dic2nary-media', 'dic2nary-media', true)
on conflict (id) do nothing;

drop policy if exists "dic2nary_media_select" on storage.objects;
create policy "dic2nary_media_select"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'dic2nary-media');

drop policy if exists "dic2nary_media_insert" on storage.objects;
create policy "dic2nary_media_insert"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'dic2nary-media');

drop policy if exists "dic2nary_media_update" on storage.objects;
create policy "dic2nary_media_update"
  on storage.objects
  for update
  to anon, authenticated
  using (bucket_id = 'dic2nary-media')
  with check (bucket_id = 'dic2nary-media');
