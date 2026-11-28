# NAVAYI — Living Audio Universe

## Implementation approach

NAVAYI is implemented as a mobile-first Expo Router / React Native / TypeScript prototype using the fixed Managed Mobile starter. The experience is intentionally product-real rather than a static moodboard: each primary area is a route, the tab bar is persistent, and secondary journeys are represented by stack routes with lightweight local state. Content is data-driven in `constants/navayi.ts`, while reusable visual primitives in `components/navayi/` keep the three visual directions and all six product areas consistent.

The first delivery is a polished interactive prototype with no invented commercial pricing and no claim that conceptual AI/voice processing is live. User actions such as mood selection, playback, sleep timer, voice preview, memory consent, language selection, and collection saving work locally in the prototype so the flows can be evaluated end-to-end.

## Project structure

- `app/(tabs)/` — Home, Explore, Create, Library and Profile routes plus the persistent navigation shell.
- `app/player.tsx` — immersive audio player with Living Light modes, waveform, narrator and ambient controls.
- `app/sleep.tsx` — calm sleep-session setup and start flow.
- `app/voice.tsx` — Voice Experience landing and conversational audio UI.
- `app/memory.tsx` — conceptual Living Memory flow with explicit consent, temporary-processing language and a 10-minute session framing.
- `app/settings.tsx` — language, audio, personalization, privacy and notification settings.
- `app/vip.tsx` — VIP capability comparison without final prices or invented usage terms.
- `components/navayi/` — shared cards, living-light backgrounds, tab bar, waveform, buttons, headers and mini-player.
- `constants/navayi.ts` — brand tokens, content models, moods, narrators, ambient sounds and route copy.
- `assets/images/` — NAVAYI launcher and splash identity assets.
- `public/manus-routes.json` — complete route manifest for preview tooling.

## Design exploration

1. **Dreamy Universe** — probability 0.06. Midnight sky, moonlit gradients and soft stars with a sleep-first mood.
2. **Premium 3D Cards** — probability 0.08. Layered cards, restrained depth and a clean premium product surface.
3. **Magical Emotional Realms** — probability 0.07. Distinct emotional atmospheres and portals that make the product feel category-defining.

Chosen direction: **Living Realms** — a controlled combination of the three, using Dreamy Universe calm, Premium 3D Cards structure and Magical Emotional Realms as the signature. The interface should feel like a quiet environment that responds to sound, not a generic streaming dashboard.

## Design movement

Living Realms: cinematic ambient product design for emotionally intelligent audio.

## Core principles

- One visual hero per screen; the UI stays spacious and never competes with the listening moment.
- Living Light is meaningful feedback: light, motion and color respond to voice, rhythm, ambient sound and session progress.
- Emotional clarity before feature density: labels are human, controls are few and easy to reach one-handed.
- Conceptual features are clearly framed as private, temporary and experimental rather than overpromised.

## Color philosophy

Midnight ink and deep navy create a safe night-time canvas. Moon lavender and dream blue carry discovery and calm; warm aura and memory gold are reserved for human voice and memory moments; calm teal marks nature and completion. Saturation stays controlled so the product feels premium, not neon.

Primary tokens: `#080D1A`, `#101A32`, `#5C6FFF`, `#B5A8FF`, `#F1B38A`, `#E2C98D`, `#7BD1C5`, `#E6EAF4`.

## Layout paradigm

The app uses an editorial vertical flow with wide breathing room, horizontal content rails and a floating central Create action. Hero experiences are asymmetric: a large atmospheric orb or realm card anchors each screen while compact chips and controls orbit the main decision. Secondary information is revealed progressively through bottom sheets or route screens rather than dense dashboards.

## Signature elements

- **Living Light**: a soft multi-stop radial glow behind active content, with tiny particles and a waveform-like pulse.
- **Mood Orbs**: tactile circular state controls that turn emotional intent into a route or recommendation.
- **Realm Cards**: rounded, layered cards with a distinct atmosphere, an audio cue and one clear action.

## Interaction and animation

Tap targets are generous and label-led. Press states use a short opacity/scale response; selected moods bloom with a subtle aura; active audio uses a looping pulse that stays slow enough for night-time use. Route transitions keep the same atmosphere behind the content. Sleep and player views progressively reduce contrast; Living Memory uses a warm, slower glow. No animation is required to understand the interface.

## Typography system

Use the starter's platform-safe system stack with a soft, modern hierarchy: 30–34px display titles, 20–24px section headings, 16px body, 13–14px supporting copy, and 11–12px overlines. Keep line height generous and avoid all-caps beyond tiny overlines. The UI is LTR-ready and the spacing/labels are structured so RTL localization can be added without changing the information architecture.

## Brand essence

NAVAYI is a living audio universe for people who want to rest, feel, remember and create through sound. Personality: **quietly magical, intimate, intelligent**.

## Brand voice

Headlines are warm and invitational. CTAs are direct but gentle; the app speaks like a thoughtful companion rather than a wellness coach.

- “What would feel good right now?”
- “Let the room grow quiet with you.”

## Wordmark and logo

The wordmark is a custom soft-corner uppercase NAVAYI with the final I represented by a small vertical light beam. The icon is a crescent-like sound wave enclosing a tiny star, giving the launcher a recognizable silhouette without baked-in rounded corners.

## Signature brand color

**Moon Lavender `#B5A8FF`** — a calm, ownable lavender that reads as light in the midnight universe and becomes a soft bridge between technology and emotion.

## Product journeys

### Personalized sleep journey

Open Home → select “Sleep deeply” → review the recommended sleep world → adjust ambient mix and timer → start player → Living Light gradually dims as the session progresses.

### Create an audio experience

Open Create → choose “Sleep story” → pick narrator → tune Rain/Forest ambience → preview → create → save to Library and start playback.

### Living Memory concept

Open Voice Experience → choose Living Memory → read consent and temporary-processing explanation → choose a photo/voice placeholder → choose a conversation theme → begin a clearly labelled 10-minute conceptual session.

## Delivery boundary

This stage focuses on high-fidelity UI, connected navigation and local interaction states. Audio, real-time voice processing, YouTube playback, accounts, subscriptions, permanent storage, and database persistence are intentionally represented as product-ready UI surfaces rather than claimed as implemented services.
