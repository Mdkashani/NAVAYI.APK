# NAVAYI

Independent Flutter application foundation. This repository is intentionally separate from Emergent and from the earlier sleep companion project.

## Product baseline
- Flutter Android-first foundation
- Dark cinematic visual system
- Independent UI, conversation, and narrator language settings
- Planned 13 UI locales: en, fa, ar, de, fr, es-419, pt-BR, tr, it, ko, hi, zh-CN, zh-TW
- Planned modules: Sleep & Relaxation, AI Voice Studio, Memory Voice, Living Memory, Living Light, library, subscription and admin.

## Current implementation
- App shell, theme tokens, navigation, splash state and home screen scaffold.
- No production backend, AI provider, payment processor, audio asset, or facial animation service is connected yet.
- Do not represent Living Light or AI features as live until their real services are integrated and tested.

## Run
1. Install Flutter stable and Android SDK.
2. Run `flutter pub get`.
3. Run `flutter run`.
4. Add approved reference media under `assets/images/` and `assets/audio/`.

## Security
Never commit API secrets, private keys, seed phrases, wallet credentials, or production user data.
