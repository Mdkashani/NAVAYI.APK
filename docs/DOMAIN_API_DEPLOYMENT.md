# NAVAYI Domain API deployment

This change adds the first real domain API slice needed by the Player and Library:
- published audio content and soundscape listing/details
- authenticated Library list/add/remove
- authenticated profile read/update

It does **not** implement voice generation, avatar, character, subscription, conversation, or memory endpoints. Those service interfaces remain contracts only.

## Regional Node.js / MySQL

1. Deploy the server with the existing production environment variables.
2. Apply the new migration using the production database connection:
   `pnpm exec drizzle-kit migrate`
3. Configure the server-side Forge storage variables:
   `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`.
4. Upload approved audio files to private storage. Insert a row into `audio_contents` with its storage key, metadata, duration, and `isPublished=true`. No demo content is seeded.
5. The API signs private media URLs server-side. The Forge key and database URL must never be exposed to Expo.

Regional routes:
- `GET/POST /api/content`
- `GET /api/content/:id`
- `GET/POST /api/soundscapes`
- `GET /api/soundscapes/:id`
- `GET/POST /api/library`
- `DELETE /api/library/:id`
- `GET/PATCH /api/profile/me`

## Global Supabase

1. Apply `supabase/migrations/20261222190000_audio_library.sql` to the intended Supabase project.
2. Deploy `supabase/functions/navayi-api`:
   `supabase functions deploy navayi-api`
3. Ensure the private buckets `navayi-audio` and `navayi-artwork` exist. The migration creates them if absent.
4. Upload approved media and insert published metadata rows into `audio_contents`. No demo rows are inserted.
5. The Edge Function uses the caller's JWT and anon key; row-level security owns access checks. No service-role key is placed in the mobile app.

The Expo adapter now calls `/functions/v1/navayi-api/api/...` for the shared domain paths.

## Deployment and acceptance boundary

The code and migrations are committed, but no production database migration, Supabase function deployment, Forge storage configuration, or live API request has been performed from this environment because deployment credentials and target project access were not supplied here. Do not mark backend connectivity complete until each target is deployed and verified with authenticated and unauthenticated requests.

A published content row with a valid private storage object is required before the app can play real media. Empty results are expected until content is deliberately uploaded and published.
