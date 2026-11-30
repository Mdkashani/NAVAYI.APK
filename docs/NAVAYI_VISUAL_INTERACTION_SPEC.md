# NAVAYI — Visual Direction & Interaction Specification

Status: implementation guide, not a claim that every screen is complete.
Reference direction: Grok concept imagery previously selected by the product owner.
Core identity: **Living Cosmic Universe × Living Aurora Luxury**.

## 1. Experience principle
NAVAYI should feel like entering a quiet, living environment—not opening a conventional media dashboard. Keep the interface immediately understandable: one primary action per screen, restrained motion, clear typography, and calm contrast. Visual depth supports orientation; it must never compete with reading or sleep.

## 2. Design language
- Mobile-first baseline: 390 × 844 logical viewport.
- Persian RTL and English LTR; use directional padding/alignment rather than hard-coded left/right where possible.
- Dark cosmic foundation: midnight navy / ink, with aurora violet, muted teal, mist blue and restrained warm dawn accents.
- Living Aurora: soft radial glows, layered atmospheric gradients, subtle grain/particles only where performance permits.
- Floating Material 3D: limited depth for the hero object, narrator/avatar cards and primary controls; avoid excessive glass panels.
- Glass surfaces: translucent, low-contrast surfaces with a clear border and readable foreground. Do not blur every card.
- Typography: legible, calm, generous line height; avoid tiny uppercase labels as primary information.
- Motion: short, eased transitions; no flashing, strobing, sharp pulses or high-frequency parallax. Respect reduced-motion settings.
- Sleep mode: progressively reduce contrast, motion and luminance; never rely on saturated full-screen white.

## 3. Home
1. Brand/title and language controls remain compact.
2. One immersive hero with a single primary “Start session” action and secondary “Create” action.
3. Curated worlds presented as a horizontal, browsable rail.
4. A clear entry to Create Studio and the user's library.
5. Keep payment/account actions out of the primary emotional path; place them in Profile/settings.
6. Use locally bundled approved Grok artwork as the hero/card art once source assets are transferred and rights/quality checked. Until then, use the current abstract gradient fallback rather than remote hotlinks.

## 4. Create Studio
Use a guided sequence with a persistent preview:
1. Experience type: narrated story / ambient soundscape.
2. Narrator: avatar, language, voice character and a short sample.
3. Mood/world: forest, coast, rain, mountain dawn and future curated scenes.
4. Ambient layers: selectable sounds with per-layer gain; show unavailable assets as unavailable, not as playable.
5. Narration tone and story prompt.
6. Duration and content generation.
7. Preview, regenerate, save to Library, or start session.

Separate visual selection from audio capability. A narrator card marked “sample” must play an actual sample before being represented as playable. Generation buttons must show loading, error, quota and success states.

## 5. Living Light
The user chooses whether adaptive light is enabled—not a color or a manual intensity value.
- Inputs: selected mood, ambient mix, narrator vocal envelope/timbre, and elapsed session progress.
- Output: slow, bounded color-temperature / hue / opacity changes with a long easing curve.
- Fade the narrator and ambience gradually near session end; light follows the same envelope and reaches a soft near-black state.
- Hard safety limits: no flicker, no strobe, no rapid hue cycling, no sudden brightness jumps.
- Provide an off switch, reduced-motion mode and battery-conscious mode.
- The current Create Studio visual is only a mood-linked preview. It is not live audio-reactive and must be labelled accordingly until the audio engine is connected.

## 6. Audio and TTS tiers
- Free: Voice Studio provider, subject to verified API, voice quality and usage limits.
- Premium/VIP: ElevenLabs and/or Gemini TTS through a provider abstraction.
- Store provider keys server-side only. Never ship credentials in Flutter.
- Route by entitlement and locale; implement timeout, retry, fallback voice, usage accounting and cost ceilings.
- Keep provider selection configurable so the product is not locked to one vendor.

## 7. Payment checkout states
- Quote loading, quote ready, quote expired, transfer submitted, checking chain, confirmed, underpaid, wrong network/token, duplicate hash, rejected and manual review.
- Show exact crypto amount, asset/network, destination, QR, USD reference, quote timestamp and expiry.
- A TXID submission is not proof of payment. Entitlement is granted only after server-side chain verification.
- Never ask the customer for a seed phrase, private key or wallet login.

## 8. Acceptance criteria
- RTL/LTR layout checked at 390 × 844 and narrow Android widths.
- Every interactive element has loading/disabled/error/success feedback.
- No decorative motion blocks the main action or causes sleep-mode brightness spikes.
- All visual assets used in production are local, optimized and licensed/approved.
- Accessibility labels, scalable text and reduced-motion behavior are verified.
- Screen-by-screen acceptance is recorded separately from the existence of a route or mockup.
