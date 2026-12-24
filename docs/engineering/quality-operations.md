# NAVAYI Quality Operations — A1 to A5

**Owner:** ChatGPT quality-operations workstream  
**Branch:** chatgpt/navayi-quality-ops  
**Base:** chatgpt/library-backend-integration  
**Scope boundary:** This workstream must not modify the Claude/Cloud-owned courtyard renderer, house routes, room screens, or navayi-expo-mobile branch.

## Operating rules

1. Work test-first: add a failing contract test, implement the smallest compatible change, then refactor.
2. Do not write to main; keep this branch isolated and submit a Draft PR for review.
3. Never persist access tokens, signed media URLs, source voice recordings, portraits, user IDs, email addresses, raw error messages, stack traces, or private content titles in diagnostics.
4. Do not enable a paid provider, add a secret, apply a production migration, deploy, or merge without explicit owner approval.
5. CI success is not device acceptance. Galaxy A16 measurements must be reported separately.

## A1 — Error observability

### Current implementation

- lib/observability/error-reporter.ts keeps a bounded in-memory list of allowlisted diagnostics.
- A diagnostic contains only source (app, audio, backend), severity, a short uppercase code, timestamps and occurrence count.
- Repeated adjacent errors are deduplicated; retained events are capped; callers receive defensive copies.
- lib/backend/transport.ts records normalized backend failures without endpoint URLs or response bodies.
- lib/audio-engine-core.ts records stable codes for initialization and playback failures. Raw error text remains only in the existing UI-facing engine state and is not copied into diagnostics.
- Tests cover privacy, validation, deduplication, bounded retention, clear behavior and backend/audio integration.

### Remaining acceptance work

- Add an app-level diagnostics export/report surface with explicit user/developer action.
- Decide whether local persistence is needed; if enabled, use a short retention period and the same strict allowlist.
- Add crash/native fatal-event capture only if a privacy-reviewed, low-cost SDK or native mechanism is justified. No third-party telemetry SDK is currently installed.

## A2 — State management and recovery

### Current implementation

- lib/recovery/playback-recovery.ts defines a versioned, validated playback recovery snapshot.
- It stores stable track IDs, queue index, position, volume, repeat mode and save timestamp only. Signed URLs and audio source values are deliberately excluded.
- Parsing rejects malformed, unsupported, future-dated and expired snapshots; default retention validity is seven days.
- lib/recovery/playback-recovery-storage.ts provides an AsyncStorage-compatible adapter with save/restore/clear and removes invalid or expired records. The adapter is unit-tested but is not yet connected to app lifecycle or a resume prompt.

### Remaining acceptance work

- Connect the snapshot to AsyncStorage and lifecycle/background checkpoints.
- Resolve saved stable IDs against the authenticated user's current Library before offering recovery.
- Present an explicit resume prompt; never autoplay after process death.
- Test interrupted writes, logout/account switching, deleted/unavailable tracks, offline restore and migration between snapshot versions.

## A3 — Persian, RTL and accessibility

### Current implementation

- Existing lib/text-direction.ts remains the single text-direction detector.
- lib/accessibility/metrics.ts provides WCAG contrast calculation and a 48dp minimum touch-target check.
- Tests validate the NAVAYI text/accent palette against dark surfaces and the 48dp target baseline.

### Remaining acceptance work

- Audit all routes and shared controls for I18nManager/RTL layout behavior, icon mirroring, mixed Persian/Latin content, Jalali dates and number formatting.
- Add component-level accessibility labels, roles, hints, focus order and scalable text tests.
- Run visual layout checks on narrow Android screens and at enlarged font scales. Unit tests alone do not prove screen-level RTL correctness.

## A4 — Performance and cost controls

### Current implementation

- lib/observability/performance-monitor.ts retains a bounded sample window and reports count, failures, average/max/p95 latency and request/response byte totals by coarse category only.
- lib/backend/transport.ts measures backend request duration and payload byte counts without retaining URLs, request bodies or response bodies.
- Existing backend transport already applies timeouts and retries only idempotent methods; POST mutations are not retried automatically.

### Remaining acceptance work

- Collect audio startup/seek and scene frame-time measurements on the Galaxy A16; do not infer GPU, RAM, thermal or battery metrics from JavaScript timings.
- Add cache hit/miss and duplicate-request measurements before changing cache policy.
- Add TTS usage/cost accounting only after a provider is selected and its current pricing/quota contract is verified. No TTS cost estimate is asserted in this document.
- Define budgets from measured baselines, not guessed performance numbers.

## A5 — Documentation and maintainability

### Required maintained records

- docs/STATUS.md: verified current state, exact commit and test evidence.
- docs/MULTI_BACKEND_ARCHITECTURE.md: provider routing, authentication, deployment and parity.
- docs/adr/: architectural decisions and known trade-offs.
- This document: quality operations ownership, acceptance gates and outstanding work.

### Release checklist

- [ ] pnpm check
- [ ] pnpm lint
- [ ] pnpm test
- [ ] pnpm exec expo export --platform web
- [ ] git diff --check
- [ ] Android debug build on the exact candidate commit
- [ ] Physical Galaxy A16: playback, background/foreground, interruptions, recovery, RTL, touch targets, GL scene, thermal and memory checks
- [ ] Authenticated and unauthenticated backend smoke tests for both providers
- [ ] Privacy review: logs, local persistence, permissions, consent, deletion and secret boundaries
- [ ] Review Draft PR diff and CI evidence; merge only after explicit owner approval

## Evidence status at this revision

- A1: first implementation slice present; persistent diagnostic export and native crash capture remain open.
- A2: recovery contract, AsyncStorage adapter, account-bound coordinator, Audio Engine queue-index/readiness controls and user-confirmed app-level restore are implemented; physical process-death/device validation remains open.
- A3: reusable metrics and palette/touch-target tests present; full screen/component RTL and accessibility audit remains open.
- A4: backend timing/payload instrumentation and aggregation present; device performance and provider cost measurement remain open.
- A5: this operational document added; release evidence must be updated after each verified run.
- CI run 51594938551 on commit ed0cc3fcfb4be8bf2c56dfd3df3419d3ce4c674d: Deno check, TypeScript, lint, Vitest and Expo web export all passed. Vitest: 131 passed, 1 skipped. Lint: 0 errors and 7 warnings in existing app/house files not changed by this PR.
- Android build and physical Galaxy A16 runtime acceptance: not verified for this branch.
