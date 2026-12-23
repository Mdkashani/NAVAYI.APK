create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.audio_contents (
  id uuid primary key default gen_random_uuid(), title text not null, subtitle text, description text,
  kind text not null default 'soundscape' check (kind in ('story','soundscape','meditation','voice')),
  storage_path text not null, artwork_path text, mime_type text not null default 'audio/mpeg',
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  is_published boolean not null default false, created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists audio_contents_published_kind_idx on public.audio_contents(is_published, kind, created_at desc);
create table if not exists public.audio_library_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid not null references public.audio_contents(id) on delete cascade,
  created_at timestamptz not null default now(), unique(user_id, content_id)
);
create index if not exists audio_library_items_user_created_at_idx on public.audio_library_items(user_id, created_at desc);
alter table public.profiles enable row level security;
alter table public.audio_contents enable row level security;
alter table public.audio_library_items enable row level security;
create policy "Profiles are readable by owner" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Profiles are insertable by owner" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Profiles are updatable by owner" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Published audio is readable" on public.audio_contents for select to anon, authenticated using (is_published = true);
create policy "Library is readable by owner" on public.audio_library_items for select to authenticated using (auth.uid() = user_id);
create policy "Library is insertable by owner" on public.audio_library_items for insert to authenticated with check (
  auth.uid() = user_id and exists (select 1 from public.audio_contents c where c.id = content_id and c.is_published = true)
);
create policy "Library is deletable by owner" on public.audio_library_items for delete to authenticated using (auth.uid() = user_id);
insert into storage.buckets (id, name, public) values ('navayi-audio','navayi-audio',false),('navayi-artwork','navayi-artwork',false) on conflict (id) do nothing;
create policy "Published audio storage is readable" on storage.objects for select to anon, authenticated using (
  bucket_id = 'navayi-audio' and exists (select 1 from public.audio_contents c where c.storage_path = name and c.is_published = true)
);
create policy "Published artwork storage is readable" on storage.objects for select to anon, authenticated using (
  bucket_id = 'navayi-artwork' and exists (select 1 from public.audio_contents c where c.artwork_path = name and c.is_published = true)
);
create or replace function public.handle_new_navayi_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_navayi on auth.users;
create trigger on_auth_user_created_navayi after insert on auth.users for each row execute procedure public.handle_new_navayi_user();
