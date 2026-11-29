# NAVAYI Integration Readiness

## Current backend inventory
- Flutter Android client; shared Flutter architecture intended to support iOS later.
- Supabase project in Frankfurt; authenticated Edge Function `navayi-api` currently handles assistant chat, daily fiat FX reference rates, order creation/submission, and admin plan/order operations.
- OpenRouter text chat is wired to `OPENROUTER_API_KEY` and optional `OPENROUTER_MODEL`. Edge Function v6 now enforces server-side daily quotas (20 requests/day Free; 100/day with active VIP), uses a 25-second provider timeout, and exposes admin-only `admin_integrations_status` to report configured/not-configured flags without revealing secrets. Actual secret presence and provider billing status still need an authenticated admin runtime check.
- Splash player expects `assets/audio/navayi_intro.mp3`; repository currently contains only `.gitkeep` and a README in `assets/audio/`. Dropbox source file `/sleep/1000006329.mp3` exists (579,476 bytes), but binary transfer is blocked because Dropbox Dash binary-content access is not licensed in this account and the regular temporary download route has not succeeded. Do not ship a placeholder.
- Current crypto payment flow stores USD plan price and wallet address, then accepts a user TXID for review. Edge Function v6 now rejects manual VIP confirmation unless the order is marked chain-verified. Automated on-chain verification is not yet deployed.
- Current app has no confirmed production TTS, STT, music-generation, or speech-streaming provider integration.

## Recommended AI/provider matrix
| Capability | Recommended provider | Server secret | Status |
|---|---|---|---|
| Chat, sleep-plan reasoning, personalization text | OpenRouter with a pinned, evaluated model | `OPENROUTER_API_KEY`; optional `OPENROUTER_MODEL` | Existing text-chat route; verify key and add quotas/evals |
| Natural voice narration (TTS) | ElevenLabs multilingual TTS; retain provider abstraction | `ELEVENLABS_API_KEY`, voice IDs | Not connected; account/key required |
| Speech recognition (STT) | OpenAI Audio Transcriptions (Whisper) | `OPENAI_API_KEY` | Not connected; account/key required |
| Music / ambience generation | Keep deterministic licensed audio library first; evaluate a licensed generation API only after rights/cost review | Provider-specific | Not connected |
| Payment support triage | Existing OpenRouter text model, fed only sanitized verifier results | `OPENROUTER_API_KEY` | Not connected to verifier |
| On-chain verification | Deterministic chain RPC/indexer adapters; no LLM in approval path | `TRONGRID_API_KEY` for production TRON indexing; RPC URLs may be configured | Foundation migration applied; adapters and quote source still required |

## Secret handling
Set secrets only in Supabase Edge Function Secrets (project dashboard or an authorized secrets workflow). Never put them in Flutter, GitHub source, ARB files, or client-visible config. This connector session does not expose a secret-write action, so keys cannot be installed from here.

Required secrets before production:
- `OPENROUTER_API_KEY` (verify existing value through the admin-only status action; do not replace blindly)
- `ELEVENLABS_API_KEY` and approved voice IDs (if TTS is enabled)
- `OPENAI_API_KEY` (if STT is enabled)
- `TRONGRID_API_KEY` (production TRON/TRC-20 verifier)
- A commercial-use-permitted crypto price quote provider credential, if the selected plan requires one.

## Payment verification foundation
Migrations `20261129100743_navayi_payment_verification_foundation`, `20261129100821_navayi_payment_verification_rpc_fix`, `20261129100856_navayi_ai_usage_quota`, and `20261129100948_navayi_payment_verification_user_index` are applied. It adds immutable-quote fields, verification state and metadata, a private audit table, and a restricted service-role-only confirmation RPC. The VIP activation trigger now rejects any confirmation unless the order is marked verified and has an expected crypto amount and TXID.

Important: the existing order-creation endpoint does not yet populate the crypto quote fields, and no chain adapter currently calls the confirmation RPC. Therefore automatic verification is intentionally fail-closed and cannot yet activate VIP. Next backend tasks: select a commercial price-data license, implement per-chain read-only adapters (BTC, SOL, TRX/TRC-20, BNB, XRP), test against known confirmed and negative TXIDs, then enable the RPC call. The new admin-only integration-status action reports only boolean key presence for OpenRouter, ElevenLabs, OpenAI, TronGrid, and the crypto-price provider; it does not reveal secret values.

## UI handoff contract
The UI should only:
1. Create order and display returned immutable quote (asset, network, exact amount, destination, expiry).
2. Submit TXID against that order.
3. Poll/read verification state and show pending / verified / manual review / rejected.
4. Never set VIP status locally; read the server-issued subscription.
5. Never collect private keys, seed phrases, or wallet signing permissions.

## Release blockers
- Obtain and install provider secrets.
- Finish chain adapters and quote snapshot logic, then test on real chains.
- Transfer the original splash MP3 into `assets/audio/navayi_intro.mp3`.
- Complete TTS/STT provider wiring and quota/rate-limit controls.
- Finish OAuth provider/redirect setup and test on a real Android device.
- Confirm successful CI APK build and perform device QA.
