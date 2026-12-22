# Independent Review — NAVAYI @ 4740f2d

**Baseline:** `4740f2dce309b728c3bdaf7c26f960a0d3f0f602`  
**Compared range:** `1e6682ecb856dfe6928ad3d491b1c6f831f8900a..4740f2dce309b728c3bdaf7c26f960a0d3f0f602`  
**Scope:** read-only review of the requested implementation; no product files changed.

## Executive result

The requested areas are **not fully verified**. The camera controller has a useful minimal guard and cancellation path, but its tests do not establish complete race/lifecycle safety. The courtyard mapping mostly follows the documented object-to-destination intent, with a few semantic and camera-policy gaps. The Design System has basic labels and selected/disabled state on some controls, but accessibility coverage, modal semantics, contrast evidence, and RTL behavior remain incomplete. No native-device claim is supported by the repository status.

## 1. Camera transition and timer lifecycle

Files:
- `components/navayi/camera-transition.ts`
- `tests/camera-transition.test.ts`

### Verified in source/tests
- A second `start()` while `running` returns false.
- The timer handle is nulled and `running` reset when the timer callback executes.
- `cancel()` clears a pending timeout, resets state and calls `onCancel` only when running.
- Existing fake-timer tests cover one navigation after the duration, repeated taps, cancellation before expiry, and restarting after finish/cancel.

### Gaps — not fully covered
1. **Synchronous callback exceptions:** if `onStart` throws, `running` remains true and no timer is installed. If `navigate` throws, `onFinish` is skipped. Neither path is tested or defined by contract.
2. **Cancellation idempotence:** no test calls `cancel()` twice or checks callback cardinality across repeated cancellation.
3. **Callback ordering/state:** no assertions verify `onStart`, `onFinish`, `onCancel` ordering or state observed from inside callbacks.
4. **Boundary durations:** zero/negative duration and timer scheduling boundaries are not covered.
5. **Unmount integration:** the unit test calls `cancel()`, but there is no React Native render/integration test proving the effect cleanup is bound to the actual mounted component and that no state update/route action occurs after unmount.
6. **Animation lifecycle:** the controller test does not prove that the Animated veil is stopped/reset on all completion/error paths. `onCancel` only calls `veil.stopAnimation()`; it does not reset the veil value.

**Conclusion:** rapid-tap and ordinary cancellation cases are covered; “race and timer release completely covered” is not supported. The implementation should remain marked prototype until exceptional callback paths and component lifecycle are tested.

## 2. Courtyard object mapping and camera rules

The governing document is `docs/NAVAYI_CLOUD_ROLE_AND_INSPIRATION.md`, which requires a single-storey Iranian courtyard house, two camera modes (normal and POV), and a provider-independent UI. Its detailed Cloud step list maps: garden door → Soundscapes; memory wall → Living Memory; bed → Sleep; gramophone → Live Conversation; bookshelf → Library; photo frames → Narrators; chest → VIP; desk → Create; window → Living Light.

### Current mapping
- Window → local Living Light color cycle, normal mode, no route.
- Garden → `/explore`, POV.
- Memory wall → `/memory`, POV.
- Bookshelf → `/library`, normal.
- Photo frames / Narrators → `/create`, normal.
- Bed → `/sleep`, POV.
- Gramophone → `/voice`, POV.
- Desk → `/create`, normal.
- Chest → `/vip`, normal.

### Findings
- The semantic destination labels mostly match the governing map. The Garden door is labelled “Soundscapes” but routes to the general Explore screen; this is acceptable only if Explore is explicitly the Soundscapes entry point. The code does not establish that contract.
- Photo frames route to Create. This matches the later owner decision recorded in `docs/STATUS.md` (Narrator selection is currently in Create; a separate Narrators area is deferred). It is not a dedicated Narrators destination.
- The normal/POV assignment is hard-coded per object. The governing role document requires two camera modes but does not define a normative per-object camera matrix. Therefore the current mapping cannot be called fully compliant or non-compliant against a precise camera rule that is absent from the governing text.
- POV is currently a dark veil followed by navigation, not a camera movement. The component itself labels this as PROTOTYPE; the status document also says the real camera move is not built. Do not describe this as a completed POV camera transition.
- The house is still a tile/grid layout, not the specified three-quarter cutaway architectural scene. The code comment says “cutaway plan view”; this is not evidence of a three-dimensional cutaway implementation.

**Conclusion:** destination mapping is broadly aligned with the documented intent, but Soundscapes routing and the normative per-object camera matrix need explicit acceptance criteria. The rendered house and POV treatment remain prototypes.

## 3. Design System — accessibility, contrast, RTL

File: `components/navayi/design-system.tsx`

### Accessibility
- Card's pressable variant has role=button and selected state, but its label is optional. A tappable Card can therefore be exposed without an accessible name.
- Chip exposes role, label, selected and disabled state. This is the strongest accessibility implementation among the controls.
- Input exposes an accessibility label and polite live region for error text, but does not expose invalid/error or disabled state explicitly to assistive technology. It also overwrites caller-provided `onFocus` and `onBlur` handlers from `TextInputProps`.
- Modal and BottomSheet mark their inner Pressable as `accessibilityViewIsModal`, but do not expose dialog/sheet role or a named modal container. The backdrop Pressable is also labelled as a close action while the nested content Pressable has no explicit accessibility role/name; screen-reader traversal and backdrop dismissal semantics are not tested.
- StatePanel exposes a role, but loading/empty/error announcements and retry focus behavior have no accessibility tests.

### Contrast
- Main text uses `COLORS.text`, secondary text uses `COLORS.muted`, error uses `COLORS.danger`; controls use primary/gold/ink tokens.
- The source does not include contrast calculations, and there are no automated contrast assertions. Alpha-based chip borders/backgrounds and the muted text on `surfaceMuted` are particularly important to verify against the actual token values.
- A palette association is not proof of WCAG contrast. No contrast pass claim is justified without measured foreground/background pairs (including opacity compositing).

### RTL
- Input derives text direction from the value/placeholder and sets `textAlign` and `writingDirection`. This only addresses the input text itself.
- Layout uses physical `left` for the Card accent bar and does not use logical start/end positioning. Other row layouts rely on React Native flex direction and do not explicitly establish RTL mirroring.
- Existing `text-direction` tests validate direction detection only. They do not render components in RTL, test focus/error states, modal layout, icon placement, or physical edge alignment.

**Conclusion:** basic accessibility metadata and input text-direction handling exist; comprehensive accessibility, contrast, and RTL compliance are unproven.

## 4. Unsupported completion claims / evidence

- `docs/STATUS.md` explicitly says Android/iOS and real-device tests have not been run.
- It records 37 tests as successful for the prior stage, but explicitly says there is no React Native render/RTL integration test; only text-direction logic was tested.
- The camera transition is explicitly a dark veil prototype, not real camera movement.
- Living Light is explicitly a local color cycle, not audio-reactive.
- The home scene is still a layout prototype, not the final three-quarter cutaway visual.
- The latest recorded CI baseline in `docs/STATUS.md` is run `50770980649` for commit `073c72e`; this is not CI evidence for `4740f2d`. A successful prior commit does not prove this HEAD's CI.
- No evidence in the reviewed source establishes end-to-end provider parity, production Regional API deployment, or device-tested backend sessions.

## Required follow-up before accepting these areas

1. Add controller tests for thrown callbacks, callback ordering, repeated cancel, and boundary durations; add a component-level cleanup test.
2. Define and test the object-to-route and object-to-camera matrix, including whether Explore is the canonical Soundscapes entry.
3. Add accessible names/states/roles to every interactive control and test modal/sheet focus and dismissal behavior with screen-reader semantics.
4. Add measured contrast tests for all text/action combinations and RTL render tests for components (not only direction detection).
5. Update completion language only when CI for the exact SHA and relevant native/emulator evidence exist.

**Review verdict:** changes are reviewable as an incremental prototype, not as production-ready implementation. No merge recommendation until the above gaps are resolved or explicitly accepted by the product owner.


---

# Independent Review — NAVAYI @ 99a27268

**Reviewed HEAD:** `99a27268ca242f23f5871a172fad4a33123952eb`  
**Review date:** 2026-12-22  
**Scope:** Player/Mini Player behavior, shared player state, backend client/auth wiring, current status evidence.  
**Method:** read-only source review against the live `navayi-expo-mobile` branch. No Cloud-owned files were changed.

## Executive verdict

The latest Expo branch is still an implementation prototype. The navigation shell and global Mini Player placement exist, but the Player is not connected to a real audio runtime. The current controls can change local UI state without changing audio. Backend routing is partly scaffolded, but the Regional auth client does not persist or replay the bearer token required by its own server session endpoint. Production backend parity is not established.

## 1. Player and Mini Player — P0

Files reviewed:
- `lib/player-store.ts`
- `components/navayi/global-mini-player.tsx`
- `components/navayi/ui.tsx`
- `app/player.tsx`
- `app/_layout.tsx`
- `app/(tabs)/library.tsx`

Findings:
1. `lib/player-store.ts` explicitly documents that it is UI state only. `startPlayback()` changes an in-memory object; it does not load or control an audio player.
2. `app/player.tsx` uses hardcoded sample titles, narrator metadata, elapsed/duration values, a static waveform, and a local queue. Its Play/Pause action only updates the store boolean.
3. Volume, repeat, ambient toggle, and queue index are local React state. They are not connected to an audio engine.
4. `MiniPlayer` defaults to sample content ("Moonlit Harbor" / "Warm voice · 08:24"). The global wrapper currently supplies a store value, but that store itself is not backed by audio playback.
5. The Mini Player nests an `IconButton` pressable inside a parent `Pressable`. The source does not prove that the inner Play/Pause tap cannot also trigger the parent's navigation action. No component-level interaction test covers this.
6. `Waveform` and `LivingLight` are deterministic visual animations, not audio-progress or signal analysis.
7. `app/(tabs)/library.tsx` builds its list from `AUDIO_ITEMS` and local state. It is not reading the new backend service contract or a verified user's persisted library.

Acceptance requirements:
- A single real audio engine must own source, position, duration, queue and playback status.
- Mini Player and Full Player must observe the same engine state.
- Sample titles and fabricated timing/waveform must be removed from production states.
- Inner Play/Pause must be tested not to navigate.
- Library rows must resolve to actual playable source metadata or display a truthful empty state.

**Verdict:** P0 not complete. The current Player is a UI prototype, not a functional audio player.

## 2. Backend and authentication — P0/P1

Files reviewed:
- `lib/backend/auth.ts`
- `lib/backend/regional.ts`
- `lib/backend/supabase.ts`
- `server/_core/regionalAuth.ts`
- `server/routers.ts`

Findings:
1. The Regional server's `/api/regional/auth/session` route requires a Bearer token and returns `null` when no token is provided.
2. The current `createRegionalAuthRepository` returns the sign-in/sign-up session but does not persist its `accessToken`. Later `getSession()` and `getCurrentUser()` requests do not pass an `accessToken`. Therefore the client cannot reliably restore the Regional session after sign-in or app restart.
3. The server currently issues a long-lived JWT and exposes session validation; it does not define a refresh-token rotation endpoint. A client call to `/api/regional/auth/refresh` would not have a matching route.
4. `server/routers.ts` currently exposes only the system and basic auth tRPC routers. The profile/content/library/voice/avatar/character/subscription/conversation/memory/soundscape domain routes are not implemented there.
5. The shared services introduced by PR #5 use `/api/...` paths for both providers. The Supabase adapter currently concatenates those paths directly to the Supabase project URL. That is not by itself a Supabase REST endpoint or a declared Edge Function route. The matching global API endpoint/function and schema mapping are not present in the reviewed branch.
6. The current Supabase generic request adapter defaults the Authorization header to the public anon key. It does not retrieve the active Supabase session token for authenticated domain requests. This can cause RLS-protected operations to execute as anon unless callers manually pass an access token.
7. Current `health()` implementations report configuration presence, not a live health probe. The `ok` field should not be interpreted as verified backend availability.

Acceptance requirements:
- Persist Regional JWTs in native secure storage; use an explicit web-safe policy.
- Attach the stored Regional bearer token to authenticated requests and clear it on sign-out.
- Attach the active Supabase session access token by default, with explicit request token taking precedence.
- Do not claim refresh-token rotation until a matching server endpoint exists.
- Define and implement the provider-specific domain endpoint mapping (Supabase Edge Function/RPC versus Regional API), including schemas and authorization.
- Add integration tests for request URL, headers, session restoration and authorization behavior.

**Verdict:** PR #5 can provide a client-side contract scaffold, but production backend connectivity and parity remain unverified until the missing endpoints and auth wiring are addressed.

## 3. Other product-state and release risks

- Profile currently displays hardcoded identity/member counters instead of verified account data.
- The package identifier remains the template value `space.manus.navayi.t248785843676889`; the status record correctly leaves this for owner approval.
- The current CI workflow checks TypeScript, lint, Vitest and Web export. It does not build an Android APK or validate native audio behavior.
- No physical Android device evidence is present for the reviewed HEAD.
- The current `docs/STATUS.md` still marks Player as a pending stage and explicitly states that real audio playback is not wired. That status is consistent with the code review.

## Required follow-up

1. Complete the Audio Engine before marking Player/Mini Player complete.
2. Fix and test Regional token persistence and Supabase active-session authorization.
3. Implement or explicitly defer provider-specific domain endpoints; keep production connectivity marked unverified.
4. Replace fake Player/Library/Profile data with real state or explicit empty states.
5. Run exact-HEAD CI and a native Android build; then test on a physical Android device before any native-ready claim.

**Review verdict:** Do not accept Player or backend as production-ready on this HEAD. The navigation shell is a useful prototype, but real playback, authenticated domain requests, provider endpoint parity and device QA remain open.
