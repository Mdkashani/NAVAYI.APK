# NAVAYI — Product Acceptance Specification
Version: 1.0
Date: 2026-12-23
Status: Frozen product acceptance baseline for implementation; unresolved commercial/legal/technology decisions remain explicitly gated
Base branch snapshot: `navayi-expo-mobile` at `99a27268ca242f23f5871a172fad4a33123952eb`
Prepared on: `chatgpt/navayi-product-acceptance-spec`\nBaseline frozen: 2026-12-23 following owner instruction to finalize the product acceptance baseline.

> This document consolidates the owner's product intent and existing repository decisions into testable acceptance criteria. It is a product contract, not evidence that any listed feature is implemented. Where repository code conflicts with this specification, the current code must not silently redefine the product. Record the conflict and resolve it through an explicit decision or a reviewed implementation plan.

## 1. Product definition and release philosophy

NAVAYI is a Persian-inspired, globally available, audio-first immersive environment. Its primary metaphor is a living, contemporary Iranian courtyard house. It is not a conventional dashboard with decorative house-themed cards.

The product must combine:
- an explorable architectural environment;
- reliable audio playback and audio experiences;
- context-aware camera transitions between overview/third-person and first-person POV;
- stained-glass lighting that reacts to audio and timers;
- interactive objects with meaningful destinations and behavior;
- privacy-first voice, avatar, memory and conversation features;
- global and regional service delivery behind a provider-neutral application contract.

Release quality is a product requirement. A feature that technically works but looks, feels, performs or behaves materially below the approved experience is not accepted for public release.

### 1.1 Release maturity states

| State | Meaning | Permitted claims |
|---|---|---|
| Prototype | Concept, mock, placeholder or local-only behavior | Must be labelled prototype/mock |
| Implemented, unverified | Code exists but required tests or runtime evidence are missing | No production-ready claim |
| Release Candidate | Critical flows implemented; automated and platform QA substantially passed; known limitations documented | Candidate for controlled testing only |
| Public Release | Release gates in section 15 passed and owner approves release | Public availability may be claimed |

No screenshot, source-code inspection or web export alone proves native camera, sensor, audio-focus, background playback, thermal or battery behavior.

## 2. Decision authority and source-of-truth rules

### 2.1 Product decisions already established

The following are owner-approved product intentions from prior project discussions:
- One-storey Iranian courtyard house, central pool, iwan/veranda, surrounding rooms, garden, wooden windows and stained glass.
- Three-quarter architectural cutaway view as the principal Home presentation.
- Two meaningful camera perspectives: third-person/overview for navigation and object selection; POV for immersive experiences.
- Phone rotation should change viewing direction during POV using device orientation sensors, with touch fallback.
- The Intro camera journey should visually flow into the active Home camera, not cut to an unrelated screen.
- Stained-glass windows and their physical placement are functional: their transmitted light/color/intensity must respond to music, sound and timers.
- Player and Mini Player must observe one audio playback source of truth.
- Persian language/content must not be conflated with backend region, market country, payment country or physical location.
- Authentication and phone verification are separate from market/region detection. Phone number is optional and must not determine a user's market.
- A single global base subscription price across markets is the current pricing direction under discussion. Taxes, payment availability, legal restrictions and payment methods may vary by market. No final numeric price is approved here.
- The Iranian regional service is intended to be reachable only from eligible domestic Iranian network access. Access through VPN/proxy or from outside Iran must not be treated as verified Iranian domestic access. The exact enforcement and user-facing behavior must be validated for legal, operational and false-positive risks before launch.
- No pull request may be merged and no public release may occur without the owner's explicit approval.

### 2.2 Existing repository rules retained

- Cloud owns writes to `navayi-expo-mobile`.
- Independent review/documentation work must use a separate branch and PR.
- Do not write to Cloud-owned branch or `main` from the independent reviewer role.
- Do not merge any PR without explicit owner approval.
- Never add secrets, tokens, private keys or production credentials to source control.
- Preserve existing assets and untracked files unless explicitly reviewed.
- Every implementation batch records files, tests, build, device evidence, commit SHA, push state, blockers and next step.

### 2.3 Conflict-resolution rule

The repository currently contains older statements that provider selection is locale-based and that the house can be implemented as a lightweight layout. These are not sufficient to satisfy the newer product intent:
- Content language, UI language, market, network eligibility and backend provider are separate dimensions.
- A tile/card arrangement is not an architectural house.
- A dark veil is not a camera move.
- A local color cycle is not audio-reactive Living Light.
- A UI playback store is not a functioning audio engine.

Do not silently implement contradictory rules. Update the relevant architecture docs and tests when the owner-approved contract is implemented.

## 3. Product experience and information architecture

### 3.1 Primary navigation

Five persistent destinations:
1. Home
2. Explore
3. Create
4. Library
5. Profile

The house is the spatial Home experience, not a replacement for the five-tab information architecture. Navigation must remain understandable, accessible and usable without requiring spatial interaction for routine tasks.

### 3.2 Core user journeys

**Entry:** Intro → language preference → account/guest path → service eligibility and region routing → Home.

**Explore:** Need/mood/search → discovery results → preview → play, save or create from the result.

**Create:** Goal/type → script or prompt → narrator/voice → character/avatar where applicable → soundscape → preview → generation job → result in Library and Player.

**Sleep:** Choose audio/timer → enter sleep POV → avatar/room lighting follows sleep sequence → audio fades/stops according to timer → return safely.

**Soundscape:** Select garden door → transition from third-person to POV → soundscape environment and audio controls → return to Home.

**Live Conversation:** Select gramophone/character → review identity, voice, memories and conversation settings → confirm duration and cost/credit → enter POV → live session → controlled end → return to Home.

**Living Memory:** Select memory frame → choose authorized photo/text/audio → review consent and processing → playback/revisit in POV → manage or delete source and derived assets.

**Live Memories Album:** Approach album in POV → turn pages → inspect subtle animated still photographs → select an authorized person/photo → choose permitted voice, memory context and conversation topic/tone → review cost and duration → start conversation while remaining in POV.

## 4. House architecture and visual acceptance

### 4.1 Required architectural composition

Home must depict a coherent, one-storey Iranian courtyard residence:
- central courtyard with a reflecting pool (howz);
- iwan/veranda facing the courtyard;
- rooms arranged around the courtyard;
- garden/greenery;
- wooden doors and windows;
- stained-glass/lattice windows with recognizable physical placement;
- believable walls, openings, depth, roof/cutaway treatment and circulation.

The principal view is a three-quarter cutaway/axonometric-like architectural view that communicates the relationship between courtyard, veranda and rooms. It must read as one connected house, not a collection of floating cards or unrelated tiles.

The Nasir al-Mulk Mosque is a reference for transmitted light, stained-glass color, shadow and rhythm only. Do not copy its religious plan, mihrab, inscriptions or ornament. The house remains a contemporary Iranian domestic architectural interpretation.

### 4.2 Spatial integrity

Acceptance criteria:
- [ ] The user can visually understand where each room is relative to the courtyard.
- [ ] The pool is physically inside the courtyard, not merely a decorative circle/card.
- [ ] The veranda and room thresholds are visually legible.
- [ ] Windows are attached to architectural openings and cast/emit light into the house.
- [ ] Interactive objects are located at their corresponding physical positions.
- [ ] Camera movement preserves spatial continuity; no arbitrary teleport or unrelated screen overlay.
- [ ] The scene remains legible at common phone aspect ratios and accessibility text scales.
- [ ] Reduced-quality rendering retains the same architectural composition and interaction semantics.

### 4.3 Art direction

Style: Persian Quiet Luxury + Dark Editorial + Contemporary Iranian Architecture.

Core palette:
- Deep Night `#040D1C`
- Midnight Navy `#071326`
- Persian Navy `#102A4D`
- Tile Blue `#153C62`
- Turquoise `#42C6C3`
- Soft Gold `#D6B36A`
- Nasir Rose `#C98286`
- Warm Cream `#EFE5D2`
- Warm White `#F8F5EE`
- Warm Rose `#E3A6A0`
- Soft Sky Blue `#78B8C2`

Dark mode is the primary application UI. Avoid neon, aggressive gradients, excessive ornament and generic glassmorphism. Persian UI typography: Vazirmatn; Latin: Manrope. Preserve correct RTL/LTR behavior, numeral order and mixed-script layout.

## 5. Camera system and immersive navigation

### 5.1 One central camera system

Implement one centrally managed camera system. Screens and objects request camera states/transitions; they must not create conflicting independent camera controllers.

Required conceptual states:
- `HOUSE_OVERVIEW`: three-quarter/cutaway overview.
- `THIRD_PERSON`: normal navigation and avatar/object interaction.
- `OBJECT_FOCUS`: cinematic approach to a selected object.
- `FIRST_PERSON`: immersive POV exploration.
- `SLEEP_POV`: sleep experience camera.
- `MEMORY_POV`: memory/album/conversation viewpoint.

The state machine must define valid transitions, duration/easing, interruption behavior, cancellation, back/exit path and ownership of the active experience. The exact rendering engine and camera implementation are architecture choices to be validated against Expo/React Native compatibility and target-device performance.

### 5.2 Camera motion vocabulary

Required supported motion primitives, where appropriate:
- Dolly in/out;
- Pan;
- Orbit;
- Tilt;
- Tracking;
- Crane/elevate;
- First-person walk/turn;
- Cinematic object-focus transition.

These are not a checklist to run all effects at once. Each movement must have a clear purpose, consistent spatial coordinates, smooth easing and a predictable return route.

### 5.3 Object interaction flow

For an immersive object:
1. Tap/select object in third-person.
2. Validate that the destination and required data are available.
3. Move camera toward/focus the object.
4. Transition into the target POV.
5. Start or resume the corresponding experience without losing audio state.
6. Provide a clear, accessible exit/back action.
7. Return camera to the correct Home/third-person state.

No dark overlay or route change alone may be labelled a camera transition.

### 5.4 Device orientation and touch fallback

During POV:
- Use supported device orientation data (gyroscope/rotation vector or platform-equivalent) to adjust view direction.
- Apply smoothing, calibration/recenter, sensitivity setting and bounded yaw/pitch.
- Prevent drift, sudden jumps and unstable sensor updates.
- Touch drag must remain available as fallback and must coexist predictably with system gestures.
- Support reduced motion, sensor disable, pause/resume and immediate exit.
- Do not claim true physical head translation or six-degree-of-freedom tracking from a phone gyroscope. Phone orientation changes view direction; it does not provide reliable room-scale head position.
- Request only the permissions genuinely required by the selected sensor/API; do not request microphone permission for camera orientation.

### 5.5 Camera acceptance tests

- [ ] Unit tests cover state transitions, invalid transitions, repeated taps, cancellation, unmount and recovery.
- [ ] Integration tests verify camera state and navigation state cannot diverge.
- [ ] A transition cannot be triggered twice by rapid taps.
- [ ] Back/exit works from every POV route.
- [ ] Audio playback and timer state survive camera transitions.
- [ ] Sensor loss/permission denial falls back to touch without blocking the experience.
- [ ] Recenter and sensitivity controls work.
- [ ] Android physical-device test records sensor behavior, frame rate, latency and thermal impact.
- [ ] iOS device/simulator behavior is separately recorded when available.
- [ ] No visual veil is accepted as proof of camera motion.

## 6. Intro-to-Home continuity

The approved concept is one continuous cinematic camera journey:
1. NAVAYI logo appears within the moon.
2. Camera travels through the sky.
3. Camera descends toward the house.
4. Camera approaches the three-quarter cutaway view.
5. The final camera pose/state is handed to the live Home camera.

Existing intro timing reference: 19 seconds, with approximately 700 ms audio fade-out where applicable. These values must be checked against the actual approved asset and current implementation; they are not permission to distort asset timing.

Acceptance:
- [ ] Intro and Home use compatible coordinate systems, camera pose and scene assets.
- [ ] The transition does not reveal a separate scene or abrupt cut.
- [ ] Intro completion, skip (if approved), app backgrounding, resume and unmount are deterministic.
- [ ] Audio cleanup and no-duplicate-playback are verified.
- [ ] Web fallback does not import unsupported native modules.
- [ ] Performance is measured on representative low/mid/high devices.

## 7. Living Light — audio-reactive stained-glass system

### 7.1 Product intent

Stained-glass windows are functional architectural elements. Their color, intensity and transmitted light must respond to the current music, soundscape and timer. They are not decorative cards and a manually cycling accent color is not the final feature.

### 7.2 Logical pipeline

**Audio Analysis**
- Consume supported audio analysis data from the active playback/audio pipeline.
- Derive stable, smoothed features such as overall energy/amplitude, low/mid/high frequency energy when available, onset/transient intensity and silence state.
- Respect the actual capabilities and licensing/API constraints of the chosen audio library. If frequency-band analysis is unavailable on a platform, define a documented fallback rather than inventing data.
- Do not request microphone permission merely to analyze audio already played by NAVAYI. If microphone input is a separate feature, request explicit consent for that feature only.

**Living Light Engine**
- Convert audio features and timer/mood state into color, intensity, pulse, diffusion and animation parameters.
- Combine generated illumination with each pane's fixed base glass color; do not replace the identity of the glass.
- Use smoothing, hysteresis and rate limits to avoid flicker.
- Silence should produce a calm low-energy state, not random flashing.
- Provide intensity control, pause/disable, reduced motion and battery saver behavior.

**Glass Rendering**
- Render light at the actual window locations.
- Communicate light transmission onto nearby walls, floor, curtains and pool where the renderer permits.
- Preserve spatial relationship and the architecture's base lighting.
- Degrade gracefully on low-end devices without changing the product meaning.

### 7.3 Audio and timer inputs

Living Light may react to:
- active music/audio playback;
- soundscapes and ambient layers;
- sleep timer/countdown and remaining time;
- user-selected calm/energy palette or mode.

The timer must not create a false audio signal. Timer-driven lighting is a separate input blended by a documented rule.

### 7.4 Living Light acceptance tests

- [ ] Test signal fixtures include silence, low energy, steady tone/energy, transient peaks and changing levels.
- [ ] Output is deterministic for the same input sequence and configuration.
- [ ] Glass base colors remain identifiable.
- [ ] Rapid signal changes do not cause visible flicker.
- [ ] Silence produces a calm state.
- [ ] Timer state is independently testable.
- [ ] Player pause/stop/end updates lighting correctly.
- [ ] Background/foreground and audio interruption restore state correctly.
- [ ] Reduced motion and battery saver lower rendering cost.
- [ ] Physical-device performance, battery and thermal behavior are measured.
- [ ] The UI identifies whether light is driven by real audio analysis or a fallback animation.

## 8. Audio engine, Player and Mini Player

### 8.1 Single source of truth

There must be one app-level playback runtime shared by Player, Mini Player, Home and any experience that controls audio. UI components must subscribe to the same runtime state; no screen-local fake progress or parallel player instance is permitted.

Expected state dimensions include:
- idle/loading/ready/playing/paused/buffering/ended/error;
- current track/experience identity;
- current time and duration from runtime events;
- queue and repeat mode;
- volume/mix state where supported;
- background/lock-screen state;
- active interruption and recovery state.

### 8.2 Required behavior

- Play, pause, seek, queue, next/previous where supported.
- Real duration/progress, not fabricated UI timers.
- Lock-screen metadata and system media controls on supported platforms.
- Background playback and correct audio focus/interruption behavior.
- Headphone/Bluetooth disconnect handling.
- Sleep timer and fade-out.
- No duplicate playback on route changes or re-renders.
- Explicit empty state when no real published audio exists; never seed fake content/history as if real.
- Audio source and media URL must be validated before playback.
- Player state must remain coherent through POV and camera transitions.

### 8.3 Acceptance

- [ ] Unit tests use a deterministic fake audio adapter.
- [ ] Integration tests cover lifecycle, queue, progress, seek, interruptions and cleanup.
- [ ] Android build succeeds with the required audio configuration.
- [ ] Physical Android tests cover lock screen, notification controls, background playback, interruption, headset disconnect and sustained playback.
- [ ] iOS behavior is separately tested when target build is available.
- [ ] Player and Mini Player always show the same current item and state.
- [ ] No claim of production playback without real content/media source and device evidence.

## 9. Interactive house object map

Object-to-feature mapping must remain consistent and each object must perform a real action:

| House object | Feature | Camera expectation |
|---|---|---|
| Courtyard / pool | Home, pause/ambient state | Overview / third-person |
| Stained-glass windows | Living Light controls/visualization | Third-person focus; optional close view |
| Garden door | Soundscapes | Object focus → POV |
| Gramophone | Live Conversation | Object focus → conversation POV |
| Bed | Sleep | Object focus → Sleep POV |
| Memory wall/frame | Living Memory | Object focus → Memory POV |
| Live Memories Album | Photo album and AI-recreated conversation | POV throughout album interaction and session |
| Chest | VIP and entitlements | Third-person |
| Bookshelf | Library | Third-person |
| Desk/notebook | Create / Voice Studio | Third-person |

Mapping may be refined only through an explicit product decision. An object must not navigate to an unrelated screen simply because that route currently exists.

## 10. Live Memories Album and Living Memory

### 10.1 Distinction

Living Memory is the broader user-owned memory feature. Live Memories Album is a distinct immersive album experience and must not be treated as merely another name for Living Memory.

### 10.2 Album experience

- Album has physical pages and a believable 3D/spatial interaction.
- User approaches and interacts with the album in POV.
- Pages turn with controlled gestures/animation.
- Imported photos must be user-provided or otherwise authorized.
- Still photos may receive only subtle, low-amplitude animation (e.g. blink, small smile, slight head/eye movement) while preserving identity and source appearance.
- Do not turn the experience into an uncontrolled video or materially alter a person's identity.
- Maintain POV from entering album, browsing and selecting through the conversation session.

### 10.3 Conversation preparation and session

Before a session, user selects/confirm:
- photo/person to represent;
- authorized voice source/voice option;
- memories/context permitted for this session;
- topic or conversation direction;
- tone/feeling preference;
- duration and price/credit cost.

The initial commercial session reference is 10 minutes, but final price and cost model are not approved. Show duration, charge and credit source before start. Start billing only when the actual session begins. Provide advance warning, controlled ending, reconnect limits, interruption handling and a receipt/history entry.

### 10.4 Consent, disclosure and deletion

- Explicit permission is required for use of a person's image and voice, especially voice cloning or realistic recreation of a real person.
- Make it clear that the experience is an AI-generated recreation, not the actual presence or live participation of the person.
- Separate consent for photo processing, voice cloning, memory/context use and retention.
- Provide revocation and deletion.
- Delete source assets and derived artifacts according to a documented deletion policy.
- Protect against impersonation, unauthorized uploads and use of public figures/third parties without rights.
- Do not infer emotion as fact from voice. User-selected tone is a preference, not a verified emotional diagnosis.

### 10.5 Acceptance

- [ ] POV is maintained across album and conversation.
- [ ] Page-turn and selection controls work with touch and accessibility alternatives.
- [ ] Animation is subtle, bounded and identity-preserving.
- [ ] Consent is recorded before processing.
- [ ] AI recreation disclosure is visible before use and during the experience where appropriate.
- [ ] Duration and exact cost are shown before session start.
- [ ] Billing is based on actual session start and measured duration/usage policy.
- [ ] Reconnect, timeout, cancellation and session-end states are tested.
- [ ] User can inspect and delete source and derived content.
- [ ] No real-person voice or likeness generation is enabled without the required rights/consent controls.

## 11. Authentication, identity, region, access and subscription

### 11.1 Keep dimensions separate

The data model and backend must not conflate:
- `user_id`: stable account identity;
- `auth_provider`: Google, email, phone or future passkey;
- `phone_number`: optional verified contact number;
- `ui_language`: application interface language;
- `content_language`: language of audio/content;
- `market_country`: market used for pricing/tax/payment policy;
- `network_country`: country inferred from connection IP;
- `network_classification`: domestic residential/ISP, hosting/datacenter, VPN/proxy/unknown as confidence allows;
- `service_region`: global or regional backend/service environment;
- `payment_country`: country associated with payment instrument/provider where available;
- `residence_country`: user-declared or verified residence only where needed.

Phone prefix, content language and Google login must never independently set the user's market or residence.

### 11.2 Authentication

Preferred initial methods:
- Google Sign-In;
- email verification / one-time code or secure email link.

Optional:
- phone number + SMS OTP for account recovery or additional verification;
- passkey in a later phase.

A user may keep an Iranian phone number while living abroad. SMS availability while roaming is unreliable; therefore phone OTP must not be the only login or activation path. A verified Google account does not automatically expose a reliable residence-country claim.

### 11.3 Residence verification for subscription

The current direction is one global base subscription price, not a geographic discount schedule. Therefore residence documents should not be requested merely to choose a cheaper or more expensive subscription tier.

Request additional residence/payment evidence only when required by law, payment provider, tax handling, sanctions/export controls, fraud review or a material inconsistency that cannot be resolved with less intrusive evidence. Collect the minimum data, explain purpose and retention, restrict access and delete evidence when no longer required.

### 11.4 Global pricing direction

- One global base subscription price is the working product direction across supported countries and content languages.
- No numeric price, tier list, usage allowance or margin is approved by this document.
- Taxes/VAT, currency display, payment methods, payment provider availability, refunds and legally required restrictions may vary by market.
- Pricing must be validated against real unit economics: inference, TTS, voice, storage, bandwidth, payment fees, support, moderation and taxes.
- The product must not promise a payment method in a country until the provider and legal availability are verified.
- Iran-specific access/payment policy is a separate legal/operational workstream and must not be solved by silently changing content language or phone prefix.

### 11.5 Iranian regional service access policy

The current owner direction is that the Iranian regional service is for eligible access from Iran's domestic internet networks, not simply for anyone who selects Persian or has an Iranian phone number.

Proposed enforcement:
- Server-side IP/ASN intelligence classifies connection origin and confidence.
- VPN/proxy/hosting/datacenter or non-Iran access must not be granted Iranian regional service entitlement.
- Do not trust a client-supplied country, GPS coordinate or header.
- GPS is not a substitute for network eligibility and should not be required for ordinary service access.
- If classification is uncertain, fail safely: do not grant regional-only entitlement automatically; show a clear, non-accusatory access message and support path.
- Do not block a global user merely for using a VPN unless required by law/provider policy. The restriction here is specifically the Iranian regional service.
- Do not automatically route a denied regional request to another backend if that would bypass the owner's intended restriction or applicable law. Define fallback behavior explicitly before implementation.
- Re-evaluate eligibility at session start and sensitive operations such as subscription purchase/renewal, with sensible caching and appeal/support behavior to avoid false positives.
- Never describe IP/ASN VPN detection as 100% accurate.

Before launch, legal counsel and infrastructure/payment providers must validate sanctions, export controls, privacy, local hosting and service-access implications. This document does not provide legal clearance.

### 11.6 Provider routing

Separate routing into two decisions:
1. **Service eligibility / region policy:** whether the requested regional or global service is permitted for this connection/account.
2. **Provider selection:** which adapter and backend serves the eligible request.

Language preference may select localized content, but must not be the sole provider-routing key. The current locale-only routing in older code/docs must be reconciled with this model.

### 11.7 Subscription and entitlement security

- Entitlements are server-authoritative; hiding a UI control is not access control.
- Validate purchase receipts/webhooks server-side.
- Support active, grace, expired, cancelled, refunded, chargeback and pending states.
- Make renewal date, price, currency, tax treatment and cancellation path clear.
- Keep payment secrets server-side.
- Apply idempotency to purchase and webhook processing.
- Test account switching, restore purchases, refund and duplicate webhook scenarios.

## 12. Language and content strategy

The product separates UI language, audio-content language, conversation language and narrator voice language.

Current working proposal:
- Persian regional experience: Persian content and localized service path for users eligible for Iran, Afghanistan and Tajikistan according to the final market/service policy.
- International experience: 11 non-Persian languages plus Persian as a content/UI option where supported, giving a working total of 12 languages. The exact 11-language list and whether Chinese is included must be explicitly frozen in the localization decision record before launch; historical lists differ.
- A Persian speaker outside Iran may use Persian content on the global service and pay the same global base price as other global users.
- UI language must not force audio language; a German UI may play Persian audio or conduct a conversation in English.

Localization acceptance:
- [ ] UI locale, content locale, conversation locale and voice locale are independent.
- [ ] RTL/LTR layout, mixed numerals and text direction are tested.
- [ ] Missing translations have deliberate fallback behavior.
- [ ] Audio catalog clearly labels language, accent/variant and voice where relevant.
- [ ] Language choice does not bypass market eligibility or backend access rules.

## 13. Privacy, security and user control

Required across the product:
- Data minimization and purpose limitation.
- Explicit consent for voice, photo, memory, conversation recording/transcription and AI processing as applicable.
- Clear retention periods and deletion paths.
- Server-side authorization and per-user data isolation.
- Secure token storage on native platforms; no long-lived sensitive token in browser local storage.
- No secrets in app bundle, logs or repository.
- Rate limits, abuse detection and safe retry policy.
- Audit events for subscription, consent, deletion and sensitive account changes.
- Privacy-safe analytics; do not collect precise GPS unless a justified feature requires it.
- Export and account deletion process.
- GDPR and other applicable privacy requirements reviewed before launch.

## 14. Performance, accessibility and device support

Target devices include low-, mid- and high-tier Android devices, with iOS and web behavior evaluated separately.

Measure:
- frame rate and frame-time consistency;
- memory and GPU pressure;
- app startup and scene load;
- thermal behavior during sustained POV and lighting;
- battery drain during audio and sensor use;
- audio latency and interruption recovery;
- sensor latency and drift;
- crash-free sessions.

Requirements:
- Quality tiers may reduce shadow, reflection, particle and lighting complexity, but must preserve core spatial understanding and interactions.
- Battery saver disables or reduces expensive effects.
- Reduced motion must be respected.
- Touch targets, focus order, screen-reader labels, contrast and scalable text must be tested.
- Core tasks must remain possible without gyro or 3D animation.
- No hard-coded assumption that all phones support the same sensor or graphics capability.

## 15. Test strategy and release gates

### 15.1 Test layers

For every feature:
1. Unit tests for deterministic business logic/state machines.
2. Integration tests for service, storage, audio, sensors and backend adapters.
3. Component/UI tests for interaction and loading/empty/error/success states.
4. End-to-end and manual platform tests on emulator/device.

Follow TDD where practical:
- RED: add a test that demonstrates the missing or incorrect behavior.
- GREEN: implement the smallest change that passes.
- REFACTOR: simplify without changing behavior; rerun the relevant suite.

Never skip a failing test or weaken assertions merely to obtain a green pipeline. Record test scope and untested behavior.

### 15.2 Mandatory release gates

**Product/visual**
- [ ] Approved house composition is present and coherent.
- [ ] Camera overview/third-person/POV transitions are real and stable.
- [ ] Intro-to-Home handoff is continuous.
- [ ] Object mapping and routes are correct.
- [ ] Living Light is genuinely audio/timer-reactive or clearly scoped out of release.

**Audio**
- [ ] One source of truth for Player and Mini Player.
- [ ] Background, lock-screen, interruption and headset behavior pass on real devices.
- [ ] No fake content, progress or history.
- [ ] Sleep timer and fade behavior pass.

**Identity/region/payment**
- [ ] Auth methods work without mandatory SMS.
- [ ] Identity, phone, language, market and service region are distinct.
- [ ] Iranian regional access policy is server-enforced and legally reviewed.
- [ ] Global base price, tax, payment availability and entitlement lifecycle are tested.
- [ ] No unauthorized purchase or entitlement escalation.

**Privacy/security**
- [ ] Consent, retention and deletion are functional.
- [ ] Per-user data isolation passes.
- [ ] No client secrets.
- [ ] Legal/privacy review completed for target markets.

**Platform/reliability**
- [ ] Typecheck, lint, unit/integration tests pass.
- [ ] Web export/build passes.
- [ ] Android release build installs and runs on representative real devices.
- [ ] iOS build/device tests are completed for the claimed release scope.
- [ ] Crash, memory, performance and thermal blockers are resolved.
- [ ] Monitoring, backup/restore, incident response and rollback plan exist.

A missing platform test must be disclosed as unverified, not silently waived.

## 16. Implementation sequencing and dependency plan

Do not start all workstreams simultaneously. Complete foundations and unblock the highest-risk product paths first.

| Work package | Scope | Exit evidence |
|---|---|---|
| WP-0 Baseline | Verify branch/HEAD, existing PRs, CI, docs and ownership | Reproducible current-state report |
| WP-1 Product/architecture alignment | Resolve locale vs region routing; define camera/render architecture and contracts | Approved ADRs and tests planned |
| WP-2 Core shell/design | Design tokens, navigation, accessibility and state patterns | UI component and RTL/LTR tests |
| WP-3 Audio foundation | Shared engine, Player/Mini Player, lifecycle and content contract | Automated tests + device playback evidence |
| WP-4 House scene | Actual architectural scene, object placement and camera system | Scene review + camera integration tests |
| WP-5 POV/sensor | Orientation input, touch fallback, transitions and comfort | Sensor/device evidence |
| WP-6 Living Light | Analysis, mapping engine and stained-glass rendering | Deterministic fixtures + device evidence |
| WP-7 Core experiences | Explore, Soundscapes, Create, Sleep, Conversation and Memory flows | End-to-end journey evidence |
| WP-8 Album | Album pages, subtle animation, consent, session and billing controls | Privacy and session acceptance tests |
| WP-9 Identity/region/subscription | Auth, eligibility, market, payment and entitlement | Security/integration/legal evidence |
| WP-10 Release QA | Performance, accessibility, platform builds and operational readiness | Release-candidate report |

The exact order between WP-3 and WP-4 may be adjusted for dependency reasons, but audio playback and house/camera foundations must both be completed before claiming the immersive product is ready.

## 17. Current repository evidence at document creation

Snapshot checked on 2026-12-23:
- `navayi-expo-mobile` HEAD: `99a27268ca242f23f5871a172fad4a33123952eb`.
- `docs/STATUS.md` still reports the house as a layout/prototype; real camera movement is not built; Living Light is a local color cycle and not audio-reactive; Android/iOS device testing is absent in that status snapshot.
- `components/navayi/camera-transition.ts` explicitly describes a dark-veil prototype rather than a real camera move.
- `components/navayi/courtyard-house.tsx` currently renders object tiles around a pool layout; its window behavior cycles local colors.
- PR #9 is open/draft and reports pending CI, deployment and physical Android validation for the audio/domain integration.
- PR #8 is open/draft and reports physical Android validation still required for the shared audio engine.
- PR #5 is open and documents a provider-neutral backend contract, but its own limitations state that provider-specific domain mappings, production backend connectivity and device session validation are not complete.
- The older execution guide describes Living Light as a later phase and permits a lightweight Home before immersive work; this specification supersedes that as the final product acceptance target, not necessarily as an interim engineering sequence.
- Historical commit search results are not a reliable substitute for the current branch HEAD; always query the branch directly before implementation.

These observations are a dated snapshot, not a live claim about future commits. Re-check each path and PR head before beginning a technical batch.

## 18. Open decisions requiring an explicit record

The following must not be guessed by an implementer:
1. Final render engine/technology for the 3D house and camera system, selected after a small technical spike on target devices.
2. Final 11 non-Persian language list and whether Chinese is included.
3. Exact global subscription price, tiers, quotas, free tier and billing periods.
4. Legal/payment feasibility and final access/fallback behavior for Iranian regional service, including VPN/proxy classification and false-positive appeal.
5. Whether global service should be available to a user whose Iranian regional request is denied; no automatic fallback until explicitly decided.
6. Final Live Memories Album pricing, usage credits and AI provider/cost model.
7. Exact device performance targets (FPS, memory, battery and thermal thresholds) after representative hardware profiling.
8. Final Intro asset/timing and whether skip is permitted.
9. Exact mapping of any house object not listed in section 9.

## 19. Change control

- This document is the consolidated product acceptance baseline.
- Any change to camera semantics, house layout, Living Light purpose, audio source-of-truth, regional access, subscription pricing model, consent or data retention requires an explicit decision record.
- Update this specification and relevant tests in the same reviewed change set.
- A document update alone does not close an implementation task.
- PRs remain unmerged until the owner explicitly approves merge.
