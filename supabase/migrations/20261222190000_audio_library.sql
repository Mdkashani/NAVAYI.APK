-- Public catalog audio is isolated from the existing generated_contents/library_items product.
create table if not exists public.audio_contents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  subtitle text,
  description text,
  kind text not null default 'soundscape' check (kind in ('story','soundscape','meditation','voice')),
  storage_path text not null,
  artwork_path text,
  mime_type text not null default 'audio/mpeg',
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists audio_contents_published_kind_idx on public.audio_contents(is_published, kind, created_at desc);
create index if not exists audio_contents_created_by_idx on public.audio_contents(created_by, created_at desc);

create table if not exists public.audio_library_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid not null references public.audio_contents(id) on delete cascade,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id, content_id)
);
create index if not exists audio_library_items_user_created_at_idx on public.audio_library_items(user_id, created_at desc);

alter table public.audio_contents enable row level security;
alter table public.audio_library_items enable row level security;
create policy "Published catalog audio is readable" on public.audio_contents
  for select to anon, authenticated using (is_published = true);
create policy "Audio library is readable by owner" on public.audio_library_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Audio library is insertable by owner" on public.audio_library_items
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.audio_contents c where c.id = content_id and c.is_published = true)
  );
create policy "Audio library is updatable by owner" on public.audio_library_items
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Audio library is deletable by owner" on public.audio_library_items
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.audio_contents from anon, public;
grant select on public.audio_contents to anon, authenticated;
revoke all on public.audio_library_items from anon, public;
grant select, insert, delete on public.audio_library_items to authenticated;
grant update (is_favorite) on public.audio_library_items to authenticated;

insert into storage.buckets (id, name, public)
values ('navayi-audio','navayi-audio',false),('navayi-artwork','navayi-artwork',false)
on conflict (id) do nothing;
create policy "Published catalog audio storage is readable" on storage.objects
  for select to anon, authenticated using (
    bucket_id = 'navayi-audio' and exists (
      select 1 from public.audio_contents c where c.storage_path = name and c.is_published = true
    )
  );
create policy "Published catalog artwork storage is readable" on storage.objects
  for select to anon, authenticated using (
    bucket_id = 'navayi-artwork' and exists (
      select 1 from public.audio_contents c where c.artwork_path = name and c.is_published = true
    )
  );
