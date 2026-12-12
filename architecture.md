# NAVAYI frontend architecture

## Product direction

NAVAYI is a mobile-first platform for emotional audio experiences: sleep, relaxation, narrated worlds, AI Voice Studio, Living Memory and discovery. The app is not positioned as a conventional music player. Every screen should create one clear emotional state and one obvious next action.

## Design movement

**Living Realms / nocturnal editorial** — a deep midnight interface with restrained depth, soft atmospheric light and generous negative space. The interface should feel like entering a quiet room rather than browsing a dashboard.

### Core principles

1. One visual hero per screen; secondary content stays quiet.
2. Mood is a first-class navigation input, not a decorative label.
3. Motion is slow, ambient and purposeful: pulse for presence, progress for time, press feedback for control.
4. Every potentially sensitive voice or memory flow explains consent, temporary processing and data boundaries before action.

### Color philosophy

Midnight ink and navy surfaces provide visual rest. Moon-lavender is the owned signature color for guidance and creation. Teal represents exhale and nature, blue represents focus and depth, warm peach represents human voice, and gold represents editorial discovery or VIP without implying a final price.

### Layout paradigm

Vertical, narrative composition with full-width atmospheric cards, horizontal realm rails and compact utility rows. The primary action appears close to the emotional context that explains it. Avoid dense grids and avoid center-aligning an entire screen.

### Signature elements

- **Living Light:** a breathing orb with a thin progress ring that expresses presence and elapsed time.
- **Mood Orbs:** small, tappable emotional entry points used on Home and in discovery.
- **Realm Cards:** editorial spaces with an accent glow, concise metadata and a single “Open realm” action.

### Interaction and animation

Use 200–320ms press feedback and slow 2.5–6.4s ambient loops. Animations must stop on unmount, never block content, and remain decorative (`pointerEvents="none"`). A reduced-motion preference should later disable ambient loops while preserving the same visual hierarchy.

### Typography and brand voice

Use a clean sans-serif hierarchy with high-contrast short headlines, 11px uppercase eyebrows and muted 11–14px supporting copy. Headlines are intimate and specific: “A slower world for tonight.” CTAs are invitations rather than commands: “Enter this space” and “Create my experience.”

### Brand essence

NAVAYI is a living space for sound, story and closeness — calm, intimate and quietly intelligent.

## Runtime architecture

- **Expo Router:** `app/` owns route composition. `(tabs)` owns the persistent five-tab shell; root routes own focused journeys.
- **Design system:** `components/navayi/ui.tsx` contains the shared visual primitives. `components/navayi/tokens.ts` owns spacing, radii, type recipes and accent helpers. `components/navayi/index.ts` is the public import surface for new screens.
- **Product data:** `constants/navayi.ts` contains typed static content, accents and icon-safe data. It is intentionally separate from visual components.
- **Prototype state:** `constants/navayi-state.ts` contains a small external store using `useSyncExternalStore`. It is the seam for a future authenticated API and persistent storage layer.
- **Backend boundary:** real audio generation, real-time voice, YouTube API and durable auth/storage are not claimed by the prototype. UI copy marks conceptual or reference-only flows where relevant.

## Screen composition contract

Every screen should compose from `NavayiScreen`, a header primitive, one hero or primary card, shared rows/cards and `MiniPlayer` where playback context is useful. Page-specific styles stay next to the page; reusable visual rules belong in `components/navayi`.

## RTL/LTR readiness

Use semantic layout properties (`marginStart`, `paddingEnd`, `textAlign: "auto"`) when adding localized content. Do not encode navigation meaning with `left` or `right`. Keep copy in translation keys and preserve icon direction as a semantic choice: back/forward icons should flip for RTL at the icon layer, not by changing page structure.
