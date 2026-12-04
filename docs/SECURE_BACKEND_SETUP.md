# NAVAYI secure backend setup

## Architecture

- Flutter contains only the Supabase project URL and publishable key. Never add a Supabase secret/service-role key or an AI-provider key to Flutter, Android resources, GitHub Actions variables exposed to builds, or committed files.
- `navayi-api` is a JWT-protected Supabase Edge Function (`verify_jwt=true`). It requires a signed-in user and uses the caller-scoped Supabase client for user-owned records. Administrative quota and billing operations use the server-side admin client.
- User content is stored in RLS-protected tables. Generated audio is stored in the private `navayi-private` Storage bucket and delivered through short-lived signed URLs.

## Configure provider secrets

In Supabase Dashboard, open Project Settings → Edge Functions → Secrets (or Edge Functions → Secrets, depending on dashboard layout). Add provider credentials there, not in this repository. Secret values are intentionally not documented here.

Required for AI text generation:

- `OPENROUTER_API_KEY`

Required for at least one narration provider:

- `ELEVENLABS_API_KEY` and one valid `ELEVENLABS_VOICE_ID_DEFAULT` (or locale/narrator-specific voice IDs); or
- `FISH_AUDIO_API_KEY` and, for each of the four NAVAYI personas, a valid `FISH_AUDIO_VOICE_ID_FEMALE_MIDDLE`, `FISH_AUDIO_VOICE_ID_MALE_MIDDLE`, `FISH_AUDIO_VOICE_ID_YOUNG_FEMALE`, and `FISH_AUDIO_VOICE_ID_YOUNG_MALE` (or a deliberate default voice ID).

Optional provider configuration:

- ``OPENROUTER_MODEL``
- ``NAVAYI_TTS_PROVIDER``
- ``FISH_AUDIO_VOICE_ID_DEFAULT``
- ``FISH_AUDIO_TTS_MODEL``
- ``ELEVENLABS_VOICE_ID_DEFAULT``
- ``ELEVENLABS_TTS_MODEL``
- ``ELEVENLABS_STT_MODEL``
- ``ELEVENLABS_VOICE_ID_FA``
- ``ELEVENLABS_VOICE_ID_EN``
- ``TRONGRID_API_KEY``
- ``CRYPTO_PRICE_PROVIDER``
- ``CRYPTO_PRICE_API_KEY``

Fish Audio voice IDs may be configured per locale using names such as `FISH_AUDIO_VOICE_ID_FEMALE_MIDDLE_FA` and `FISH_AUDIO_VOICE_ID_MALE_MIDDLE_EN`. Keep provider keys server-side; never paste them into source files or commit history.

## Deploy and verify

1. Deploy the `navayi-api` Edge Function with JWT verification enabled.
2. Confirm the function is active in Supabase Dashboard → Edge Functions.
3. Sign in through the app and test text generation, narrator preview, narration storage, signed playback, and ambient generation.
4. Check Edge Function logs for provider status/error codes. Do not log request authorization headers, secret values, or user audio/text payloads.
5. Run Supabase Security and Performance advisors after schema or policy changes.

## Remaining manual dashboard control

Enable Auth → Security → Leaked Password Protection. This is a project Auth setting and is not changed by a database migration or Edge Function deployment.
