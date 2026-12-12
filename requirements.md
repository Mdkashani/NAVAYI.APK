# NAVAYI requirements

## Product areas

The prototype must preserve Home, Explore, Create / AI Voice Studio, Library, Voice Experience, Profile, Sleep & Relaxation, Immersive Player, Living Memory, VIP and Settings.

## UX requirements

- Home starts with mood and leads to a relevant realm.
- Explore combines editorial categories, personalized audio and clearly labeled Smart YouTube Discovery references.
- Create is a four-step guided studio: experience type, narrator, tone, and ambience; preview and create actions must be explicit.
- Sleep supports narrator, ambience, timer, fade-out and darken-screen controls.
- Player exposes Living Light, waveform, progress, play state, save, repeat, next/previous, volume and ambient layer controls.
- Library exposes saved, created, favorites, history, memories and collections.
- Profile exposes VIP, preferences, privacy and language settings.
- Living Memory must show consent, temporary processing language and avoid implying permanent voice or photo storage.

## Design requirements

- Premium, calm, international and mobile-first.
- Deep midnight palette with moon-lavender signature light and warm memory accents.
- Shared components must be typed, reusable and accessible through Pressable roles and labels.
- Layout must be adaptable to Android and iOS and ready for RTL/LTR localization.
- Do not invent final pricing, commercial limits or backend capabilities.

## Technical acceptance

- Keep the fixed Expo Mobile / Expo Router starter.
- Use the shared NAVAYI components rather than duplicating button, card, player or light implementations.
- Keep prototype state local and clearly bounded; leave a clean seam for future persistence.
- Run `pnpm check`, `pnpm lint`, route smoke tests and a Metro restart after meaningful UI changes.
