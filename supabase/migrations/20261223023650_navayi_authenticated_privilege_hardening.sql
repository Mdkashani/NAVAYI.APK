-- Authenticated users never need schema-management or table-truncation privileges.
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM authenticated;

-- The catalog is read-only to clients; publishing and ingestion are server-side operations.
REVOKE ALL ON public.audio_contents FROM anon, authenticated, public;
GRANT SELECT ON public.audio_contents TO anon, authenticated;

-- Account-owned library rows expose only their intended CRUD surface.
REVOKE ALL ON public.audio_library_items FROM anon, authenticated, public;
GRANT SELECT, INSERT, DELETE ON public.audio_library_items TO authenticated;
GRANT UPDATE (is_favorite) ON public.audio_library_items TO authenticated;

-- History is owner-scoped by RLS and supports read, write, update and deletion.
REVOKE ALL ON public.listening_history FROM anon, authenticated, public;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listening_history TO authenticated;

-- Existing generated-content library may only update the favorite flag.
REVOKE UPDATE ON public.library_items FROM anon, authenticated, public;
GRANT UPDATE (is_favorite) ON public.library_items TO authenticated;
