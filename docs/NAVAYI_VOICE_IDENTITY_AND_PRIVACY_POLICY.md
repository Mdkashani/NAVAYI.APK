# NAVAYI — Voice Identity, Consent and Privacy Design

Status: product/security requirements; not legal advice. Obtain jurisdiction-specific review before public launch.

## Product rule
A user uploading an audio file is not, by itself, proof that the user owns the voice or has authority to create a synthetic replica. Terms acceptance allocates responsibilities contractually but does not automatically create consent or eliminate platform obligations.

Before creating a recognizable voice replica, require the uploader to confirm that:
- they are the voice owner, or have explicit, documented permission / other valid legal authority;
- the recording was obtained lawfully;
- the intended use is private, non-deceptive conversation and not impersonation, fraud, harassment or public representation.

For a living person, the preferred route is direct voice-owner consent (for example, a short in-app consent phrase or an authenticated invitation). Do not treat a relative's upload as a substitute for the speaker's consent.

For a deceased person, do not assume that death removes voice, personality, publicity, privacy, copyright or estate-related rights. Require a documented legal basis or authorization where applicable, and route uncertain cases to review. Do not market the service as a way to bypass consent.

## Data lifecycle
1. Upload audio through an authenticated, encrypted transport.
2. Validate file type, size, duration and quality; reject unnecessary personal or third-party content.
3. Process in an isolated server-side job. Never expose raw audio or voice embeddings through public storage URLs.
4. Delete raw source audio automatically as soon as extraction and quality checks complete, with a documented hard maximum retention window (for example, 48 hours only where operationally necessary).
5. If a reusable voice profile is retained, store it encrypted, access-controlled, purpose-limited and revocable. It remains personal/sensitive identity data even when the source recording is deleted.
6. Provide user-facing deletion of the profile and associated derived artifacts; deletion must propagate to backups according to a disclosed schedule.
7. Keep access and deletion audit events without retaining the source recording.

## Session and misuse controls
- Make each synthetic session clearly an AI-generated simulation, not a live call with the real person.
- Do not permit outbound calling, messaging, financial instructions, identity verification, or statements that imply the real person is present.
- Add rate limits, abuse reporting, account suspension and review workflows.
- Provide an emergency / crisis response path for users expressing imminent self-harm intent; do not present the product as therapy or a substitute for professional care.
- Apply extra caution to minors and emotionally vulnerable users.

## Recording and screenshot limitations
Android and iOS can restrict screenshots or screen recording in some app surfaces, but no client can guarantee that users cannot record a session using another device, modified software or external capture. Do not promise “recording is impossible.” Use visible AI-simulation disclosures, watermarking where appropriate, access controls and enforceable terms as layered mitigations.

## Launch acceptance criteria
- Consent / authority attestation and review path are implemented before voice cloning is enabled.
- Voice-profile encryption, retention expiry, deletion and access logging are tested.
- Privacy notice states exactly what is stored, where, for how long and why.
- User can revoke a profile and stop future generation.
- Synthetic identity is disclosed during every session.
- Security and legal review is complete for each launch jurisdiction.
