# NAVAYI Quality Operations — A1 to A5

**Owner:** ChatGPT quality-operations workstream  
**Branch:** chatgpt/navayi-quality-ops-clean  
**Base:** chatgpt/library-backend-integration  
**Scope:** operational quality only; no house renderer, room routes, or visual-design ownership.

## A1 — Error observability
- Bounded in-memory diagnostics use strict source/severity/code allowlists; raw messages, stacks, URLs, tokens, user IDs and content titles are excluded.
- Backend transport and Audio Engine failures record normalized diagnostic codes.
- Local persistence stores only the allowlisted diagnostic envelope, with seven-day retention and a 50-event cap.
- Persistent storage is best-effort and must never interrupt playback or request handling.
- React/native fatal crash reporting is not claimed; render errors and native process death require a separately reviewed mechanism.

## A2 — State and recovery
- Versioned snapshot stores stable track IDs, queue index, position, volume, repeat mode and timestamp only.
- AsyncStorage adapter, authenticated content resolution, account-binding checks, 15-second/background checkpoints and explicit resume prompt are wired.
- Restore never autoplays: the user must explicitly select Continue.
- Signed URLs, source voice recordings, tokens and titles are not persisted.
- Remaining: physical device validation for process death, background transitions, interruptions, deleted tracks, offline restore and account switching.

## A3 — Persian and accessibility
- WCAG contrast and 48dp touch-target metrics are available as reusable checks.
- NAVAYI foreground/accent palette is tested against the dark ink/navy surfaces.
- Existing text-direction detector has separate tests for Persian, Latin, mixed text and neutral fallback.
- Remaining: route-by-route RTL mirroring, component roles/labels/hints/focus order, enlarged text and narrow-screen visual checks.

## A4 — Performance and cost
- Bounded metrics aggregate backend/audio counts, failures, average/max/p95 latency and request/response bytes by coarse category.
- Backend requests and audio readiness/seek operations are instrumented without endpoint labels, payload contents or track metadata.
- No guessed GPU/RAM/thermal/battery figures are reported. Those require physical Galaxy A16 profiling.
- TTS cost accounting remains blocked on provider selection and verified current pricing/quota.

## A5 — Maintainability
- This document defines ownership, privacy constraints and release gates.
- CI runs for the clean quality-ops branch and PR target.
- Release checklist: typecheck, lint, unit tests, Deno check, web export, Android build, authenticated backend smoke tests, privacy review and physical Galaxy A16 acceptance.
- No deployment, paid provider activation, production migration or merge is authorized by this workstream.

## Release checklist
- [ ] pnpm check
- [ ] pnpm lint
- [ ] pnpm test
- [ ] deno check supabase/functions/navayi-content-api/index.ts
- [ ] pnpm exec expo export --platform web
- [ ] Android debug build for the exact candidate commit
- [ ] Galaxy A16 playback/recovery/RTL/touch-target/thermal/memory checks
- [ ] authenticated and unauthenticated backend smoke tests
- [ ] privacy review and owner approval before merge

## Evidence
- Prior clean slice CI on the earlier work branch: 131 passed, 1 skipped; Deno, TypeScript, lint and web export passed. That result does not validate this isolated branch.
- CI for this branch must be recorded after the final commit.
- Physical Android build and Galaxy A16 acceptance are not yet verified.
