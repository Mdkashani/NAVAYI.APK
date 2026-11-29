# NAVAYI backend setup

Flutter is wired for Supabase Auth and Postgres using a publishable key only.

## Provisioning
1. Create a Supabase project.
2. Apply `supabase/migrations/202611290001_navayi_core.sql`.
3. Configure Auth providers, email templates and redirect URLs in Supabase Dashboard.
4. Build with:
`--dart-define=SUPABASE_URL=https://YOUR_REF.supabase.co --dart-define=SUPABASE_PUBLISHABLE_KEY=sb_publishable_...`

The migration includes profiles, independent UI/narrator/conversation locale preferences, audio session history and personal library records. RLS policies restrict each user's rows to their own account.

No Supabase project is currently connected to this workspace, so the schema is committed but not applied to a live database. Never add service-role or secret keys to Flutter.
