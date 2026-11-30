# NAVAYI — TTS Provider Routing Plan

This document defines the provider architecture; it does not claim that either provider is already connected.

## Product tiers
| Tier | Primary speech provider | Routing rule |
|---|---|---|
| Free | Voice Studio | Use the free-tier Voice Studio endpoint/SDK once its exact product/API contract and credentials are confirmed. Enforce a low-cost daily quota. |
| Premium | ElevenLabs | Preferred high-quality multilingual narration. |
| VIP | ElevenLabs, with Gemini TTS fallback/option | Select by language, voice availability, quality, latency and unit cost. Keep provider choice server-side. |

## Required architecture
Introduce a server-side TTS provider interface with:
- synthesize(text, locale, voiceProfile, speakingStyle, outputFormat)
- capability discovery by locale and voice profile
- normalized audio response (MIME type, bytes/stream, duration when available)
- typed provider errors and retryability
- request timeout and maximum text/audio limits

The entitlement service determines provider eligibility. The Flutter client sends only text, locale, voice profile and session/order context; it must never select a privileged provider by claiming a tier. The server loads the user's active subscription and applies the correct provider policy.

## Security and cost controls
- Keep all API keys in Supabase Edge Function secrets.
- Never expose provider keys, raw provider URLs containing credentials, or private voice identifiers to unauthenticated clients.
- Reserve usage before generation and reconcile usage after provider response.
- Set per-tier daily character/minute limits and a global spend ceiling.
- Cache only where user consent, content privacy and licensing permit.
- Do not silently downgrade a paid tier to a lower-quality provider; return a clear recoverable error or an explicitly disclosed fallback.

## Acceptance tests
1. Free user is routed to Voice Studio and cannot force ElevenLabs/Gemini by editing the request.
2. Premium/VIP user is routed according to server-side entitlement.
3. Unsupported locale returns a controlled error or approved fallback.
4. Provider timeout, quota exhaustion and malformed audio are handled.
5. Usage is not double-counted on retries.
6. Audio playback works in foreground/background and survives interruption handling.
7. Keys are absent from Flutter bundle, logs and client responses.

## Open integration prerequisites
- Exact Voice Studio product/vendor and supported API contract.
- Confirmed Voice Studio credentials and usage limits.
- Gemini TTS API enablement, supported model/regions, price and voice coverage.
- ElevenLabs voice IDs for every production locale.
- Final tier entitlements and monthly/daily usage budgets.