# NAVAYI Domain API deployment

This change adds the first real domain API slice needed by the Player and Library:
- published audio content and soundscape listing/details
- authenticated Library list/add/remove and favorite flags
- authenticated listening history with resume position
- authenticated private memory list/create/delete
- authenticated list of the current user’s published audio creations and generated audio
- authenticated profile read/update

It does **not** implement voice generation, avatar, character, subscription, conversation, or memory endpoints. Those service interfaces remain contracts only.

## Regional Node.js / MySQL

1. Deploy the server with the existing production environment variables.
2. Apply the new migration using the production database connection:
   `pnpm exec drizzle-kit migrate`
3. Apply the new Regional migration `drizzle/0003_user_library_history_memories.sql` after `0002_audio_library.sql` (the migration journal is updated).
4. Configure the server-side Forge storage variables:
   `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`.
5. Upload approved audio files to private storage. Insert a row into `audio_contents` with its storage key, metadata, duration, and `isPublished=true`. No demo content is seeded.
6. The API signs private media URLs server-side. The Forge key and database URL must never be exposed to Expo.

Additional account-owned routes:
- `GET /api/content/mine`
- `PATCH /api/library/:id` with `{ "isFavorite": boolean }`
- `GET/POST /api/history` (records content ID and last playback position)
- `GET/POST /api/memory`, `DELETE /api/memory/:id` (existing private account-owned memory entries; deletion is owner-scoped)

Regional routes:
- `GET/POST /api/content`
- `GET /api/content/:id`
- `GET/POST /api/soundscapes`
- `GET /api/soundscapes/:id`
- `GET/POST /api/library`
- `DELETE /api/library/:id`
- `GET/PATCH /api/profile/me`

## Global Supabase

1. Apply all four production migrations: `20261223023541_navayi_audio_catalog`, `20261223023545_navayi_library_history_analysis`, `20261223023650_navayi_authenticated_privilege_hardening`, and `20261223024115_navayi_audio_library_fk_index`.
2. Deploy `supabase/functions/navayi-content-api`:
   `supabase functions deploy navayi-content-api --no-verify-jwt`
3. Ensure the private buckets `navayi-audio` and `navayi-artwork` exist. The migration creates them if absent.
4. Upload approved media and insert published metadata rows into `audio_contents`. No demo rows are inserted.
5. The Edge Function uses the server-side legacy anon key for its Supabase client, extracts only a real JWT with role `authenticated` from the caller's Authorization header, and passes that token explicitly to `auth.getUser(accessToken)` on private routes. Publishable keys and legacy anon JWTs are never treated as user identities. All table access remains RLS-protected. The app contains only the public publishable key; no service-role/secret key is placed in the mobile app.

The Expo adapter now calls `/functions/v1/navayi-content-api/api/...` for domain paths. The existing production `navayi-api` function (version 14) is reserved for AI/TTS/ambient/STT/VIP/payment actions and must not be overwritten by this domain API. The new function uses a separate `audio_library_items` table so it does not collide with the generated-content `library_items` table used by the existing function.

## Deployment and acceptance boundary

The production migrations are applied and the isolated `navayi-content-api` function is deployed (version 3). The connected runtime could not make an outbound HTTP request to the project endpoint, so unauthenticated and authenticated HTTP smoke tests remain pending. Do not deploy the domain function over the existing `navayi-api` function. Do not mark backend connectivity fully accepted until both public and authenticated requests are verified.

A published content row with a valid private storage object is required before the app can play real media. Empty results are expected until content is deliberately uploaded and published.

## Production Supabase deployment snapshot (2026-12-23)

- Project `jumzuzpnaxobzycrbefr` (NAVAYI, Frankfurt) was restored from the paused state.
- Applied migrations: `20261223023541_navayi_audio_catalog`, `20261223023545_navayi_library_history_analysis`, `20261223023650_navayi_authenticated_privilege_hardening`, and `20261223024115_navayi_audio_library_fk_index`.
- New catalog tables and history table are present; existing `generated_contents`, `library_items`, and `memory_entries` were preserved.
- Authenticated roles no longer have `TRUNCATE`, `REFERENCES`, or `TRIGGER` privileges on public tables. Catalog content is read-only to client roles; user library/history privileges are narrowed and protected by RLS.
- Existing production Edge Function `navayi-api` remains version 14 and was not overwritten. New isolated `navayi-content-api` Edge Function is deployed and ACTIVE at version 1 with `verify_jwt=false`; the handler verifies user sessions itself for all private routes. The public publishable key is not treated as a user JWT.
- No production catalog rows or generated-content rows existed at the time of this check; Explore therefore returns a real empty state until approved audio is ingested. An HTTP smoke test of the deployed function could not be completed from this runtime because outbound network access to the project endpoint is unavailable; function deployment/source and database migrations were verified through the connected Supabase integration.
- Auto routing is global by default; regional network eligibility is not yet implemented and must not be inferred from locale.
- Supabase security linter still reports leaked-password protection disabled. This Auth setting requires a dashboard-level change; no connector action for it is available in this workflow.
