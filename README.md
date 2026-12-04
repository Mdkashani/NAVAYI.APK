# NAVAYI

Independent Flutter application foundation. This repository is intentionally separate from Emergent and from the earlier sleep companion project.

## Product baseline
- Flutter Android-first foundation
- Dark cinematic visual system
- Independent UI, conversation, and narrator language settings
- UI locales currently shipped: en, fa, ar, de, fr, es-419, es-MX, tr, it, ko, hi, zh-CN
- Planned modules: Sleep & Relaxation, AI Voice Studio, Memory Voice, Living Memory, Living Light, library, subscription and admin.

## Current implementation
- App shell, theme tokens, navigation, splash state and home screen scaffold.
- Supabase Auth and JWT-protected `navayi-api` Edge Function are connected; the function requires an authenticated user token.
- Private user content, RLS-protected tables, and private Storage audio paths are connected.
- OpenRouter, ElevenLabs and Fish Audio provider routing is implemented; live generation requires corresponding server-side secrets and valid voice IDs.
- Intro audio is bundled locally. Payment processing and avatar/facial animation providers are not connected.
- Voice preview uses the authenticated Edge Function and returns audio bytes directly; ambient playback loops the generated seamless bed for the selected session duration.
- Do not represent Living Light or AI features as live until their real services are integrated and tested.

## Run
1. Install Flutter stable and Android SDK.
2. Run `flutter pub get`.
3. Run `flutter run`.
4. Add approved reference media under `assets/images/` and `assets/audio/`.

## Security
Never commit API secrets, private keys, seed phrases, wallet credentials, or production user data.
