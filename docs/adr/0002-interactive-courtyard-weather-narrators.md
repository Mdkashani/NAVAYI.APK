# ADR-0002: NAVAYI interactive courtyard, weather and narrator system

Date: 2026-12-23
Status: PROPOSED — implementation is gated on product approval

## Purpose

Turn the current low-poly courtyard renderer into a coherent, selectable, sound-reactive environment. Preserve the existing one-storey Iranian courtyard-house concept, cutaway overview, stained-glass Living Light and camera state machine. Do not treat the current primitive scene as a finished house.

## 1. Scene composition

### House and architecture

- One-storey Iranian courtyard house, viewed in a three-quarter cutaway overview; retain a direct transition into first-person and sleep POV.
- Complete architectural envelope: exterior plaster/brick/stone surfaces, roof and eaves, doors, shutters, window frames, stained-glass panels, thresholds, paths, room floors, ceiling/beam details and coherent scale.
- Interior props to be modeled as distinct selectable assets rather than one decorative mesh: rugs, low table, cushions/seating, bookshelf and individual books, desk and writing objects, gramophone, bed and bedside objects, storage chest, lamps/lanterns, ceramics, tea tray and potted plants.
- Preserve the reflecting pool and iwan. Give the pool visible water movement and reflections within the Galaxy A16 performance budget.
- Use original or properly licensed assets. The Nasir al-Mulk reference remains limited to light/color language; do not reproduce its religious floor plan or copy its architecture.

### Exterior environment

- Add a navigable garden/outdoor perimeter around the house, not just the current five primitive shrubs.
- Include distinct trees, shrubs, flowers, planting beds, stone paths and small garden details. Trees must have separate trunks/canopies and animated foliage.
- Add a river behind the house, visible from the rear/side camera angles, with a continuous water surface, banks, flow animation and an independent ambient-water audio layer.
- Add animated birds in the trees and around the river. Each bird group has a selectable hit target; selection must not accidentally navigate away.
- Add a moon and the NAVAYI logo as separate scene objects. The logo must remain legible when clouds overlap it.

## 2. Selectability and object interaction

Every meaningful architectural, furniture, garden, water, sky and animal object receives a stable object ID, hitbox, label, selection state and defined action.

- A tap first selects/highlights the object and opens a compact contextual card.
- A second explicit action opens the mapped feature or changes the ambience. Do not make a single accidental tap both select and navigate.
- Environment objects can be selected even when they have no app route.
- The object registry is the source of truth for raycasting, accessibility labels, camera focus and sound controls.
- Add visible selected/pressed states and a reliable reset/close action.

## 3. Cloud and rain interaction

### Sky layout

- Two primary clouds sit in front of the moon/logo area. They are visually distinct and remain the main touch targets.
- Several smaller satellite clouds are distributed at different depths and spacing around the two primary clouds; avoid one flat row or identical overlap.
- The initial proposal is 2 primary clouds plus 4 satellite clouds, with a safe scene cap of 8 total clouds. Cloud count and placement must remain stable when the camera changes.

### Interaction model

- Touching either primary cloud starts the rain sequence with a short visual/audio ramp rather than an abrupt switch.
- Dragging a satellite cloud into the moon/logo occlusion zone increases cloud coverage; dragging it away decreases coverage. Provide a clear remove/return target so users can reduce the cloud count.
- Rain intensity is driven by actual cloud coverage and active satellite count, not by an unrelated random animation.
- Higher coverage increases rain particle density, surface ripples and the rain audio layer's gain; lower coverage reduces all three together.
- The moon can gradually dim behind cloud coverage. Keep the NAVAYI logo readable through a subtle contrast/halo treatment.
- Releasing the touch does not stop rain immediately; the current cloud state determines the ambience until the user changes it or exits the scene.
- Rain audio is a separate loop/layer mixed by the shared Audio Engine. It must not overwrite the currently playing story/music track or change its saved volume.

## 4. Multi-touch wind interaction

- A gesture beginning on the ground, garden or tree hit region controls wind; a one-finger drag remains available for ordinary selection/camera behavior.
- Two or more simultaneous touch points activate wind. The number of simultaneous fingers maps to wind strength, with a capped curve to avoid abrupt jumps.
- The drag direction determines wind direction. Tree branches, leaves, flowers and grass respond with phase offsets and bounded motion; no rigid whole-tree translation.
- Wind audio gain and foliage motion use the same normalized wind-strength value.
- On finger release, wind and its audio fade smoothly to silence.
- Gesture recognition must coexist with POV camera movement and object selection. Use explicit gesture priority and tests so a multi-touch wind gesture cannot trigger an unintended route or camera jump.

## 5. Narrators and personal voice profiles

The current Mira, Nora, Arman and Sol entries are visual concepts only; the current screen does not prove that any TTS voice is connected. Keep these as starter personas, but define real voice IDs only after provider availability and language quality are verified.

### Starter voice direction

| Persona | Intended timbre and delivery |
|---|---|
| Mira | Warm, close, gentle feminine presentation; intimate bedtime storytelling; soft consonants and measured pace |
| Nora | Airy, light feminine presentation; quiet, spacious, low-intensity meditation and sleep narration |
| Arman | Low-register masculine presentation; grounded, calm, clear documentary/story delivery without theatrical heaviness |
| Sol | Bright, clear, curious presentation; friendly learning and discovery narration, still controlled rather than hyperactive |

These are direction notes, not claims about existing provider voices or actual generated samples.

### User controls

- Preview each available voice with the same short sample before selection.
- Allow users to save a default narrator and override it per story/session.
- Personalize delivery using bounded controls: speaking speed, pitch/register where supported, warmth, emotional intensity, pause density and pronunciation/dialect.
- Offer named presets such as bedtime, intimate story, calm documentary, meditation, child-friendly story and clear learning.
- Store settings in the user's profile/preferences and restore them across sessions.
- Clearly distinguish a provider voice from a user-designed voice profile. A custom profile may combine supported voice design controls; voice cloning is a separate high-risk capability.

### Consent and privacy

- Never clone another person's voice without that person's explicit, verifiable consent.
- If the user later enables their own voice cloning, require explicit opt-in, a clear explanation of storage/retention/deletion, and a verification flow. Keep raw source recordings out of public storage.
- TTS provider credentials stay server-side. The app receives only a short-lived playback URL or generated audio result.
- Voice and narration settings must work without enabling microphone access unless the user explicitly enters a recording/voice-training flow.

## 6. Technical architecture

- Keep HOUSE_SCENE as renderer-independent scene data, but extend it with object categories, interaction types, audio-layer IDs, animation parameters and stable hitboxes.
- Keep cloud/rain/wind behavior in pure state engines with deterministic inputs and unit tests. Three.js consumes their snapshots; it does not own business logic.
- Keep rain, wind, river, birds and base playback as independent Audio Engine layers with explicit gain, mute, pause, fade and lifecycle ownership.
- Use precomputed audio-analysis timelines for Living Light; do not request microphone permission to analyze the app's own playback.
- Use optimized GLB assets, texture atlases and instancing where appropriate. Avoid per-leaf draw-call explosions, real-time shadows and expensive reflection probes on the target device.
- The main home scene should have an immersive presentation mode. Keep the cutaway overview available as an orientation/selection mode; POV remains the primary experience once the user enters the house.
- Keep a reduced-motion mode and a low-power rendering profile.

## 7. Acceptance tests

### Automated

- Stable object IDs and selectable hitboxes for every required house/exterior object.
- Cloud count/coverage deterministically maps to rain visual intensity and audio gain.
- Touching a primary cloud starts rain; removing satellite clouds lowers intensity; restoring clouds raises it.
- Two-, three-, four- and five-finger gestures map monotonically to capped wind intensity; release fades to zero.
- Wind direction follows gesture direction; wind never triggers an unrelated route.
- Audio layers can be mixed, independently muted and faded without replacing the main playback queue.
- Narrator preference serialization, restoration, per-session override and unsupported-control fallback.
- Authenticated TTS requests never expose provider secrets or accept unconsented voice-clone inputs.

### Physical device

- Galaxy A16: stable GL context, object selection accuracy, POV sensor/touch interaction, rain/wind multitouch, audio focus/headset interruption, 10-minute thermal and 15-minute battery runs.
- Record median/p95 frame time, memory, startup latency and touch-to-response latency. Do not declare the renderer production-ready without measurements.

## 8. Current implementation gaps

- Current house is a low-poly primitive prototype; it has a central pool, iwan, room/facade blocks, two stained-glass windows, a garden primitive with five shrubs, and nine feature mappings.
- There is no river, full tree asset set, birds, moon/logo sky composition, clouds, rain simulation, wind gesture or corresponding ambience mixer.
- Only feature-mapped meshes are raycast targets; ordinary architectural/environment objects are not all selectable.
- Current scene defaults to a compact 340px frame and overview camera, not a finished immersive house experience.
- Current voice page labels itself "Concept preview"; four local persona chips only change local UI state. There is no verified TTS preview, saved narrator preference or custom voice profile in this route.
- No production GLB asset or physical-device performance measurements exist yet.

## Approval gate

This ADR is a proposed implementation contract. Do not start the expanded 3D asset, weather-gesture or narrator-personalization implementation until the product owner approves this scope. Existing backend/auth fixes and already-scoped Audio Engine/Library verification may continue independently.
