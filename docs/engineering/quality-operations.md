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
- `lib/observability/error-persistence.ts` persists only the allowlisted diagnostic schema in AsyncStorage, restores records within a seven-day retention window, and tolerates storage failures.
- `components/navayi/error-diagnostics-manager.tsx` starts/stops persistence at the application root.
- Tests cover privacy, validation, deduplication, bounded retention, restore filtering, persistence lifecycle and backend/audio integration.

### Remaining acceptance work

- Add an explicit developer-only diagnostics export/report action; no raw messages or stack traces may be included.
- Add crash/native fatal-event capture only if a privacy-reviewed, low-cost SDK or native mechanism is justified. No third-party telemetry SDK is currently installed.

## A2 — State management and recovery

### Current implementation

- lib/recovery/playback-recovery.ts defines a versioned, validated playback recovery snapshot.
- It stores stable track IDs, queue index, position, volume, repeat mode and save timestamp only. Signed URLs and audio source values are deliberately excluded.
- Parsing rejects malformed, unsupported, future-dated and expired snapshots; default retention validity is seven days.
- `components/navayi/playback-recovery-manager.tsx` connects AsyncStorage, periodic 15-second checkpoints, queue/index changes and app background transitions.
- Recovery resolves stable IDs through the authenticated content API and binds the snapshot to the account that prepared it. Account changes invalidate recovery.
- The app shows a Persian resume/decline dialog after the intro. Resume restores queue index, volume, repeat mode and position only after the user explicitly taps Resume; it never autoplays after process death.

### Remaining acceptance work

- Validate Android process-death behavior and restore on a physical Galaxy A16.
- Test interrupted writes, offline restore, deleted/unavailable tracks, account switching and storage failures on device.

## A3 — Persian, RTL and accessibility

### Current implementation

- Existing lib/text-direction.ts remains the single text-direction detector.
- lib/accessibility/metrics.ts provides WCAG contrast calculation and a 48dp minimum touch-target check.
- Tests validate the NAVAYI text/accent palette against dark surfaces, the 48dp target baseline and hit-slop calculations for compact controls.
- Shared IconButton, Design System chips, Library filters, retry actions and the Player seek control now meet the 48dp interaction target without unnecessarily enlarging compact icon artwork.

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

- A1: bounded error capture, AsyncStorage persistence and seven-day restore filtering are implemented; explicit developer export and native fatal-event capture remain open.
- A2: account-bound, user-confirmed playback recovery is wired to app lifecycle and Audio Engine; physical process-death/device validation remains open.
- A3: shared controls have expanded interaction targets and palette/target metrics are tested; full route-level RTL, screen-reader and enlarged-font audit remains open.
- A4: backend and Audio Engine latency/payload instrumentation are implemented; device performance and provider cost measurement remain open.
- A5: this operational document added; release evidence must be updated after each verified run.
- CI run 51594938551 on commit ed0cc3fcfb4be8bf2c56dfd3df3419d3ce4c674d: Deno check, TypeScript, lint, Vitest and Expo web export all passed. Vitest: 131 passed, 1 skipped. Lint: 0 errors and 7 warnings in existing app/house files not changed by this PR.
- Android build and physical Galaxy A16 runtime acceptance: not verified for this branch.


## Pre-launch security audit — in progress

### Code-level controls added in this branch

- `server/_core/storageProxy.ts` now requires an authenticated user and checks the requested key against published catalog assets or assets owned by that user before issuing a signed URL.
- `supabase/functions/navayi-content-api/index.ts` now scopes Library, History and Memory reads, updates and deletes to the authenticated user ID in addition to relying on Supabase RLS.
- `server/_core/env.ts` rejects Production startup when the JWT signing secret is shorter than 32 characters, database URL or app ID is missing, storage credentials are incomplete, configured service URLs are not HTTPS, or trusted proxy hops are not explicitly configured.
- Express request bodies are bounded (1 MB JSON, 100 KB URL-encoded); baseline security response headers are applied and `X-Powered-By` is disabled.
- Remote CORS origins must use HTTPS. Secure-cookie detection uses Express's configured trusted-proxy policy rather than trusting a raw forwarded-proto header.
- Regional auth inputs now validate email shape and bound email, password and display-name lengths.
- `.gitignore` now excludes `.env` and environment-specific files while preserving example templates.
- Production dependency versions and transitive overrides were updated after the first audit found 3 critical and 54 high advisories. The production-only audit passes the moderate-severity gate with 2 low advisories remaining. The development toolchain was upgraded (Vitest 4.1.12, Vite 6.4.6, Drizzle Kit 0.31.11, patched ESLint/Rollup dependencies; unused legacy `@expo/ngrok` removed). Full dependency audit and post-upgrade CI are pending.

### Open security gates — not yet cleared

- Server-side session revocation is now implemented through the per-account `sessionVersion` claim and `drizzle/0004_user_session_version.sql`; the migration must be applied before deployment. Logout invalidates all existing server JWTs for that account.
- Regional sign-in/sign-up and Supabase Edge endpoints have no verified distributed rate limiter.
- OAuth state is an encoded redirect value; a cryptographically random, session-bound anti-CSRF state flow has not been demonstrated.
- Password-reset flow is not implemented; there are no reset links whose expiry can be verified.
- No general upload endpoint with enforced MIME/type and size policy is present in the reviewed API. Supabase Storage bucket policies and limits require dashboard verification.
- TLS termination, ingress isolation, database TLS/firewall/backups, trusted proxy hop count, production debug settings, RLS policy deployment, Git-history secret scanning and key rotation require infrastructure/owner verification.
- No production payment flow was found in the reviewed API; price/payment verification is not applicable until billing is introduced.

Do not mark this audit complete or release-ready until the open gates are resolved or explicitly accepted by the owner, and all final CI/security scans pass.
