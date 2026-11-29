-- NAVAYI core backend schema. Private user data is protected with owner-scoped RLS.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, avatar_path text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profile_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profile_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profile_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
grant select, insert, update on public.profiles to authenticated;

create table if not exists public.user_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 ui_locale text not null default 'fa',
 narrator_locale text not null default 'fa',
 conversation_locale text not null default 'fa',
 theme_mode text not null default 'dark' check (theme_mode in ('dark','light','system')),
 updated_at timestamptz not null default now()
);
alter table public.user_preferences enable row level security;
create policy "preferences_owner_all" on public.user_preferences for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.user_preferences to authenticated;

create table if not exists public.audio_sessions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 content_id text,
 content_type text not null check (content_type in ('sleep','meditation','ambient','voice')),
 narrator_locale text not null,
 duration_seconds integer not null default 0 check (duration_seconds >= 0),
 completed boolean not null default false,
 started_at timestamptz not null default now(),
 ended_at timestamptz
);
create index if not exists audio_sessions_user_started_idx on public.audio_sessions(user_id, started_at desc);
alter table public.audio_sessions enable row level security;
create policy "audio_sessions_owner_all" on public.audio_sessions for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.audio_sessions to authenticated;

create table if not exists public.library_items (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 content_id text not null,
 content_type text not null,
 created_at timestamptz not null default now(),
 unique(user_id, content_id, content_type)
);
alter table public.library_items enable row level security;
create policy "library_owner_all" on public.library_items for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.library_items to authenticated;

-- Never place service-role or secret API keys in the mobile client.
