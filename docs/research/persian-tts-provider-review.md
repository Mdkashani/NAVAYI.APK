# Persian Voice Provider Review for NAVAYI
Date: 2026-12-24
Status: Research shortlist — no provider selected and no account, credit, or production API used.

## Product requirement
NAVAYI needs four distinct Persian narrator identities (mature maternal female, mature paternal male, warm slightly husky young male, clear warm young female), reusable user-owned voice profiles, optional portrait association, voice cloning only with explicit verifiable consent, and eventually low-latency two-way conversation.

A provider is not accepted from language-support claims alone. The same Persian audition script must be rendered and reviewed for native Iranian Persian accent, prosody, pronunciation, long-form consistency, latency, interruption behavior and output rights.

## Candidate comparison

| Provider | Persian TTS | Personal voice / cloning | Public cost signal | Key constraint |
|---|---|---|---|---|
| Soniox | Persian real-time WebSocket and REST TTS; one model across 60+ languages | Short reference clip; cloned voice reused by voice ID across supported languages | Published estimate about $0.70 per generated audio hour | No free allowance confirmed in reviewed sources; published data-residency regions are US, EU, Japan and India, not Iran; provider does not itself verify user voice rights |
| ElevenLabs | Persian is listed for current v3/v4 model families; model support differs | Voice design and cloning; cloning features are plan-gated | Free tier advertised at 10,000 credits/month, roughly 10 minutes; paid tiers add commercial rights and cloning | Need exact Persian model, account eligibility, country/legal access, commercial rights and data retention verified before production selection |
| Microsoft Azure Speech | Two standard fa-IR voices: Dilara (female), Farid (male) | Custom voice exists but access is restricted/gated; not a simple four-persona solution | F0 free quota is limited to 20 transactions per 60 seconds; request output limit 10 minutes | Only two standard voices do not meet the four-identity brief; pronunciation controls/voice customization limitations must be checked for fa-IR |

## Evidence from official documentation

### Soniox
- Persian page lists fa-IR TTS over real-time and REST APIs, 60+ language support, and voice cloning. It publishes approximate TTS pricing of $0.70/hour of generated speech.
- Voice cloning documentation describes uploading a short reference clip, asynchronous processing, and use of the resulting voice ID.
- Privacy documentation says customer audio/transcripts are not used to train models and are not retained unless storage is explicitly requested or required by a feature. Stored async data has a documented 30-day deletion lifecycle.
- Terms place responsibility for voice rights, consent, notices and legal authority on the customer; Soniox says it does not verify that consent itself.

Sources:
- https://soniox.com/platform/persian
- https://docs.soniox.com/tts/concepts/voice-cloning
- https://docs.soniox.com/security-and-privacy
- https://soniox.com/policies/privacy-policy
- https://soniox.com/policies/terms-of-service
- https://soniox.com/pricing

### ElevenLabs
- Current product material lists Persian for selected v3/v4 model families, not uniformly across all models.
- Voice design and library search can help find differentiated voice identities; the connected workspace search returned Persian voice-library candidates, but no four-voice set has been auditioned or approved.
- Published pricing material advertises a free monthly credit allowance for testing, while commercial rights and voice cloning are tied to paid plans.
- Do not use any workspace voice ID in NAVAYI until the license, account eligibility, commercial use, and provider terms for that exact voice are verified.

Sources:
- https://elevenlabs.io/text-to-speech
- https://elevenlabs.io/pricing

### Microsoft Azure
- Microsoft Learn currently lists `fa-IR-DilaraNeural` (female) and `fa-IR-FaridNeural` (male) as standard Persian voices.
- The F0 quota page lists 20 transactions per 60 seconds and a maximum 10-minute output per request.
- Azure custom/personal voice is a gated capability requiring review and consent procedures; it is not assumed to be available to NAVAYI.

Sources:
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits
- https://microsoft.ai/pdf/MAI-Voice-2-Model-Card.PDF

## Current recommendation (not a final vendor decision)
1. Run a no-cost evaluation of Soniox and ElevenLabs only after confirming the account's legal/service eligibility. Azure remains a baseline control for pronunciation and cost.
2. Use the same Persian script and compare the four narrator briefs, not just one generic female and male sample.
3. For each candidate, verify actual end-user commercial rights, country restrictions, data-processing region, voice-clone consent/verification, source audio deletion, generated-audio retention, rate limits, concurrency, and cancellation behavior.
4. Calculate unit economics from generated minutes, not plan marketing claims. Keep preview samples short and cache only where licensing permits.
5. Keep a provider-neutral adapter in NAVAYI. Do not put vendor voice IDs, API keys or raw recordings in the mobile client.
6. Do not buy credits, enable a paid plan, upload the user's voice, or send production data until the user separately confirms the provider and spend.

## Decision gate
No provider is approved yet. No voice IDs are committed to the application. No audio generation, voice cloning, or production integration has been performed by this review.
