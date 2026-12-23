alter table public.audio_contents add column if not exists analysis_timeline jsonb;

alter table public.audio_library_items
  add column if not exists is_favorite boolean not null default false;

create table if not exists public.listening_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid not null references public.audio_contents(id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  updated_at timestamptz not null default now(),
  unique(user_id, content_id)
);
create index if not exists listening_history_user_updated_at_idx on public.listening_history(user_id, updated_at desc);

create table if not exists public.user_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now()
);
create index if not exists user_memories_user_created_at_idx on public.user_memories(user_id, created_at desc);

alter table public.listening_history enable row level security;
alter table public.user_memories enable row level security;
create policy "History is readable by owner" on public.listening_history for select to authenticated using (auth.uid() = user_id);
create policy "History is insertable by owner" on public.listening_history for insert to authenticated with check (
  auth.uid() = user_id and exists (select 1 from public.audio_contents c where c.id = content_id and c.is_published = true)
);
create policy "History is updatable by owner" on public.listening_history for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.audio_contents c where c.id = content_id and c.is_published = true)
  );
create policy "Memories are readable by owner" on public.user_memories for select to authenticated using (auth.uid() = user_id);
create policy "Memories are insertable by owner" on public.user_memories for insert to authenticated with check (auth.uid() = user_id);
create policy "Memories are deletable by owner" on public.user_memories for delete to authenticated using (auth.uid() = user_id);

create policy "Library favorites are updatable by owner" on public.audio_library_items for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Data API privileges are explicit and intentionally narrower than default table-wide grants.
revoke all on public.listening_history, public.user_memories from anon, public;
grant select, insert, update on public.listening_history to authenticated;
grant select, insert, delete on public.user_memories to authenticated;

-- The client may only toggle the favorite flag; it cannot reassign ownership or content.
revoke update on public.audio_library_items from anon, authenticated, public;
grant update (is_favorite) on public.audio_library_items to authenticated;
