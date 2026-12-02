# NAVAYI — Audit & Execution Checklist
Last audited: 2026-11-30
Repository: Mdkashani/NAVAYI.APK (private, default branch: main)
Latest inspected commit: c53e540f9df04fd8ebdaff4983d9e5f22d20661a
Lovable project: NAVAYI Living Universe (1507e35f-6c9b-4c90-8956-45697cdfb22a)

Legend: [x] verified complete; [~] partial / present but not production-verified; [ ] not done or blocked.

## 1. Repository and build
- [x] Confirm private GitHub repository and main branch.
- [x] Inspect current Flutter project structure and dependency manifest.
- [x] Inspect current CI workflow and latest run.
- [x] Latest inspected CI run passed Flutter analyze, tests, debug APK build and release APK build (run 46306059435, commit ac4af8c).
- [x] Debug APK artifact uploaded (85,213,061 bytes).
- [x] Release APK artifact uploaded (27,414,824 bytes; artifact expires 2026-12-06 20:34:25 UTC).
- [ ] Download and install the latest release APK on a physical Android device.
- [ ] Verify all app routes and user flows on device.
- [ ] Verify release signing and production package configuration.

## 2. Screens and UI/UX
- [x] Flutter app shell, dark theme, localization and five-tab navigation exist.
- [x] Splash screen implementation exists and calls the welcome audio asset path.
- [~] Home, Explore, Create Studio, Player, Profile and screen-map UI exist; visual/functional acceptance on device is pending.
- [~] 36-screen map exists as a navigable first-pass design inventory; it is not evidence that 36 production workflows exist.
- [ ] Audit every screen for navigation, loading, empty, error and success states.
- [ ] Complete missing production screens and route wiring.
- [ ] Review 390x844 mobile layout, Persian RTL, English LTR, accessibility and motion performance.
- [ ] Confirm Grok source images are bundled locally rather than remote-only previews.

## 3. Audio, AI and Living Light
- [x] Verified original MP3 is present at `assets/audio/1000006329 (1).mp3` (579,476 bytes); app references must match this exact path.
- [~] Audio player shell and ambient mixer UI exist.
- [x] Transfer and verify the actual MP3 in GitHub assets (579,476 bytes).\n- [ ] Transfer and verify the eight original Grok JPG assets in GitHub assets.
- [ ] Connect real nature sound files and validate multi-layer playback.
- [~] AI assistant and TTS/STT server actions exist in code; provider secrets, voice IDs and live requests require verification.
- [ ] Configure free-tier speech generation with Voice Studio, and Premium/VIP speech with ElevenLabs; evaluate Gemini TTS as an additional Premium/VIP provider behind a provider abstraction, subject to API access, regional availability and cost tests.
- [ ] Complete real story generation with narrator persona, selected tone, mood and requested duration.
- [~] Create Studio Living Light control now follows the agreed automatic model (on/off only) and displays a mood-linked visual preview; live audio-reactive mixing and session-progress fade remain unimplemented.
- [ ] Verify background playback, sleep timer, fades, battery use and interruption handling.

## 4. Subscription and payments — live database inspection
- [x] Confirm Supabase project NAVAYI is ACTIVE_HEALTHY.
- [x] Confirm wallet_addresses table has six active rows.
- [x] Active crypto assets currently configured:
  - BTC — Bitcoin
  - SOL — Solana
  - TRX — TRON (TRC20)
  - BNB — BNB Smart Chain (BEP20)
  - XRP — XRP Ledger
  - USDT — TRON (TRC20)
- [x] Crypto payment UI, order creation, TXID submission and admin review code exist.
- [x] Payment orders are designed to snapshot fiat display currency and FX rate.
- [x] Account owner confirmed that all six configured wallet addresses and networks are correct (2026-11-30).
- [ ] Create and activate VIP subscription plans; live vip_plans table currently has zero rows.
- [~] Server-side CoinPaprika USD ticker lookup now calculates and stores crypto_expected_amount, price, source, quote timestamp and 10-minute expiry; checkout displays the exact amount and expiry. Still requires live API verification, decimal/rounding tests and a full end-to-end order test.
- [ ] Implement automatic on-chain TXID/hash verification. User submits the full transaction hash (not an 8-character code); backend queries the correct chain/indexer and verifies recipient wallet, network, asset/token contract, exact amount, successful status, required confirmations, timestamp/quote window and that the TXID has not been used by another order. Current live navayi-api function has no chain-verification action; admin confirmation requires verification_state='verified' and crypto_expected_amount, so the existing flow cannot complete a verified order end-to-end.
- [ ] On successful verification, atomically mark the order verified/confirmed and activate the purchased subscription; on mismatch, keep it pending or reject with a clear reason. Never trust client-side confirmation.
- [ ] Test wrong-network, wrong-token, underpayment, overpayment policy, duplicate TXID, expired quote, pending/unconfirmed transaction, reorg/failed transaction and confirmation cases.
- [ ] Add PayPal as a visible payment method in a disabled / “Coming soon” state only. No PayPal checkout or API integration should be active.
- [ ] Keep crypto as the only enabled payment method until its full verification flow passes end-to-end tests.
- [ ] Test subscription activation, renewal, expiry, refunds/rejections and entitlement enforcement.

### Payment policy
- Cryptocurrency: intended enabled method, limited to the six currently active database assets listed above; do not enable live collection until address ownership, quotes and on-chain verification pass.
- PayPal: visible but disabled; no payment requests or checkout.
- Other fiat / bank methods: hidden or disabled for now.
- Never commit wallet secrets, private keys, seed phrases or API secrets.

### Agreed automatic crypto payment flow
1. User selects a subscription plan and one of the six configured assets.
2. Server creates an order and obtains a fresh USD-to-crypto market quote; the quoted crypto amount is locked for a short, explicit validity window.
3. App displays the exact amount, network, destination address, QR and expiry.
4. User sends funds and submits the full TXID/transaction hash from the exchange or wallet.
5. Server independently looks up the transaction on the selected chain; it does not scan the user's private wallet and never requests a seed phrase or private key.
6. Server verifies the exact destination, network, asset/token contract, amount, successful execution, confirmation depth, quote window and TXID uniqueness.
7. Only after verified on-chain evidence does the server activate the subscription and show a receipt/status to the user. Exceptions go to a review queue; the user must not receive paid entitlements based only on a submitted hash.

## 5. Backend, admin and security
- [~] Supabase Auth, RLS-protected user tables, library and session history schema exist.
- [~] Admin dashboard UI and role checks exist.
- [ ] Verify RLS policies and server-side role enforcement against the live project.
- [ ] Verify all edge-function secrets and provider status without exposing values.
- [ ] Verify admin integrations status and payment verification configuration.
- [ ] Run Supabase security and performance advisors.
- [ ] Add audit logs for payment changes and admin decisions.

## 6. Lovable status
- [x] Confirm Lovable project exists and read its current files and roadmap.
- [x] Confirm it is a separate TanStack Start / React PWA prototype, not the Flutter source project.
- [x] Confirm current Lovable agent state is needs_attention / out_of_credits; no edits or new build were made during this audit.
- [ ] Resume Lovable code changes after workspace credits are available.
- [ ] Align Lovable prototype with Flutter screen map and current NAVAYI product decisions.
- [ ] Verify its build and route tests; do not publish without explicit release approval.

## 7. Recent implementation commits
- Clarify automatic Living Light behavior in Create Studio: `c92a4e8724d59f313076b6199b1af1aaab0451c8`.
- Home hero Persian/English line-break rendering fix: `3cb827e420920270d3f3a370c10b333c214a088f`.
- Correct FX quote date validation (`YYYY-MM-DD`) for non-USD order creation: `6487fecd37b5e046753a1ecdfb4b02338b93e7b5`.\n- Crypto quote calculation and quote display: `12ee40aa099cc401b91e1c234f05e12785bbfa68`, `2e3c08557944c9024367dbf0aed1b598badbb36a`.\n- Living Light automatic-control preview: `eeb152c29dea0ecfcd01896e318e8ec3b94c1309`.\n- Visual and interaction specification: `ee8e890d71b0ad10de4a3a19ad77e492d4f7e3c7`.\n\n## 8. Immediate execution order
1. [x] Audit GitHub, Lovable, CI, payment code and live wallet table.
2. [ ] Verify wallet addresses and networks with the owner.
3. [ ] Implement PayPal disabled UI and a single payment-method selector.
4. [ ] Configure active VIP plans and crypto quote generation.
5. [ ] Implement chain verification and end-to-end payment tests.
6. [ ] Integrate original audio and image assets.
7. [ ] Complete Home, onboarding, Create Studio and immersive player flows.
8. [ ] Complete Living Light and real AI/TTS integration (Voice Studio free tier; ElevenLabs and/or Gemini TTS for Premium/VIP).
9. [ ] Finish the remaining screen audit, backend hardening and device tests.
10. [ ] Build, download and install a new release APK; verify before release.

## Important status note
A successful CI build proves that the checked-out Flutter source compiles and packages. It does not prove that payment collection, wallet ownership, AI provider configuration, audio assets, or all 36 production workflows are operational.

## 9. Latest implementation pass — 2026-11-30
- [x] Add an explicit emotional check-in to Create Studio: calm, anxious, sad, exhausted, overthinking, lonely, frustrated and worried.
- [x] Add narrator delivery styles: motherly, friendly, compassionate, calm/neutral and encouraging.
- [x] Replace the incorrect seconds-based duration selector with a 5–30 minute relaxation-session selector.
- [x] Include selected emotion, narrator tone, ambience and duration in the setup preview.
- [x] Add widget tests for the emotional check-in, narrator-tone choices and minute-based duration.
- [~] GitHub Actions is running against commit `6a30678d8e19a67d8b148adc03e1f9d521dea43d`; test/analyze/APK outcome not yet verified.
- [ ] Connect these selections to the real session/story-generation request; the current screen remains an interactive prototype.
- [ ] Revisit duration entitlements (Free/Premium/VIP) before enabling paid session limits.
