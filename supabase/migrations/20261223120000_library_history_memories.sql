alter table public.audio_contents add column if not exists analysis_timeline jsonb;
alter table public.library_items add column if not exists is_favorite boolean not null default false;

-- History supports both published catalog audio and user-owned generated audio.
create table if not exists public.listening_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id text not null,
  content_type text not null check (content_type in ('audio','generated')),
  position_seconds integer not null default 0 check (position_seconds >= 0),
  updated_at timestamptz not null default now(),
  unique(user_id, content_id, content_type)
);
create index if not exists listening_history_user_updated_at_idx on public.listening_history(user_id, updated_at desc);
alter table public.listening_history enable row level security;

create policy "Listening history is readable by owner" on public.listening_history
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Listening history is insertable by owner" on public.listening_history
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and (
      (content_type = 'audio' and exists (
        select 1 from public.audio_contents c where c.id::text = content_id and c.is_published = true
      ))
      or
      (content_type = 'generated' and exists (
        select 1 from public.generated_contents g where g.id::text = content_id and g.user_id = (select auth.uid())
          and g.status = 'audio_ready' and g.audio_path is not null
      ))
    )
  );
create policy "Listening history is updatable by owner" on public.listening_history
  for update to authenticated using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      (content_type = 'audio' and exists (
        select 1 from public.audio_contents c where c.id::text = content_id and c.is_published = true
      ))
      or
      (content_type = 'generated' and exists (
        select 1 from public.generated_contents g where g.id::text = content_id and g.user_id = (select auth.uid())
          and g.status = 'audio_ready' and g.audio_path is not null
      ))
    )
  );
create policy "Listening history is deletable by owner" on public.listening_history
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Reuse the already deployed private memory_entries table and its owner-scoped RLS policies.
revoke all on public.listening_history from anon, public;
grant select, insert, update, delete on public.listening_history to authenticated;
grant select, insert, delete on public.memory_entries to authenticated;
revoke all on public.memory_entries from anon, public;

-- Both audio and generated-content library rows expose only a user-editable favorite bit.
revoke update on public.audio_library_items, public.library_items from anon, authenticated, public;
grant update (is_favorite) on public.audio_library_items to authenticated;
grant update (is_favorite) on public.library_items to authenticated;
