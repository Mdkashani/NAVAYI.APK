# NAVAYI Voice, Personal Voice Profiles & Memory Albums
Date: 2026-12-24
Status: PRODUCT SPECIFICATION — documentation baseline; implementation not started

## 1. Product intent

NAVAYI has four built-in narrator identities and a separate personal-voice area called **Your Voice**. The system connects voice identity to the courtyard house through portrait frames, and connects listening and conversation history to a user-controlled Memory Library that can form weekly albums.

This specification supersedes the earlier four-persona voice direction in ADR-0002 wherever the two conflict. It does not change the separate house, weather, camera or Living Light scope.

## 2. Four built-in narrators

These are product-level voice directions, not provider voice IDs. A real provider voice must be auditioned in the target language before it is approved.

| Stable key | Display name | Required perceived voice and delivery | Primary use |
|---|---|---|---|
| `mother` | Mother / مادر | Adult, mature feminine voice; recognizably maternal, warm, reassuring, emotionally grounded, natural conversational cadence | Bedtime stories, personal memories, comforting conversation |
| `father` | Father / پدر | Adult, mature masculine voice; recognizably paternal, grounded, calm, warm authority without harshness | Stories, life experience, history and reflective conversation |
| `young_man` | Young Man / مرد جوان | Young adult masculine voice; pleasant, warm, engaging, slightly husky/raspy ("دو رگه") texture, not artificially deep | Everyday narration, adventure, stories and conversation |
| `young_woman` | Young Woman / زن جوان | Young adult feminine voice; clear, warm, captivating, pleasant and naturally expressive | Stories, learning, daily content and conversation |

### Voice acceptance

- Do not simulate age or gender identity by pitch shifting alone. Select a provider voice whose native timbre and delivery match the brief.
- Evaluate Persian pronunciation, fluency, prosody, names, numerals and colloquial phrasing using the same fixed audition script.
- Keep the four built-in identities stable across sessions. User adjustments affect delivery, not the underlying identity.
- Do not ship a narrator as available until its actual provider voice ID, language coverage, sample output and fallback behavior have been verified.
- If a provider cannot meet the brief in Persian, mark that voice unavailable for Persian rather than silently substituting a materially different voice.

## 3. Your Voice — personal voice studio

A separate entry in the voice experience lets the user create and manage personal voice profiles.

### Supported flow

1. User chooses **Your Voice**.
2. User records a sample or uploads an audio file.
3. User gives the profile a display name.
4. If a portrait is supplied, attach that image to this profile.
5. Explain the selected provider's voice-design or cloning method, processing, retention and deletion terms before submission.
6. Obtain explicit consent and complete any provider-required identity/voice verification.
7. Generate a preview using a fixed sample passage.
8. User accepts, renames, edits supported delivery settings, or deletes the profile.
9. Save the profile to the authenticated user's Library and make it selectable in later sessions.

### Safety, privacy and ownership

- Voice cloning is never implied by uploading audio. The UI must distinguish voice design, preset customization and actual cloning.
- Clone only the user's own voice or a voice for which the speaker has given explicit, verifiable consent. No third-party cloning based solely on the uploader's assertion where the provider requires stronger verification.
- Keep raw source recordings private; never put them in a public bucket or expose provider credentials in the mobile app.
- Use authenticated, short-lived upload/playback URLs and server-side provider calls.
- Record consent version, timestamp, subject/owner relationship, provider, processing purpose and revocation state, without storing unnecessary identity documents.
- Provide deletion of the profile and source audio, with a clear explanation of any provider-side retention that NAVAYI cannot immediately erase.
- Do not request microphone permission until the user explicitly starts a recording flow. Upload-only use must not request microphone access.
- A user can create a basic named voice profile only if a real provider workflow supports it. Do not promise unlimited profiles or free cloning before cost and provider limits are known.

## 4. Courtyard portrait frames

The house wall gains **two initially empty custom portrait frames** for personal voice profiles.

- The four built-in narrators remain available through their narrator selector and have their own fixed identity artwork; they do not consume the two custom slots.
- Each custom frame is a visual shortcut to one user-owned voice profile.
- When a user creates a profile and uploads a portrait, show that portrait in the assigned frame. If no portrait is uploaded, show a neutral voice-profile placeholder; do not invent a person's face.
- Selecting a frame opens the linked profile card with name, preview/play control, status and available actions. A separate explicit action selects the voice for playback.
- The two initial frames are capacity for the first two custom profiles, not a hard cap on saved profiles. Additional profiles remain in Library and the wall can expose a clearly designed overflow/next-frame interaction. Do not silently replace an existing frame or profile.
- Removing a profile clears its frame association. Deleting the profile must not delete unrelated stories or conversations that were narrated with it.
- A portrait belongs only to its profile and must not be reused as generic artwork or as another narrator's identity.

## 5. Memory Library and weekly albums

The Library distinguishes reusable voice profiles from user content. Voice profiles are not mixed into the story archive.

### Content collections

- **Stories:** generated or selected stories that the user explicitly saves.
- **Conversations:** eligible recorded or audio-rendered conversation sessions that the user chooses to retain.
- **Personal memories:** user-created memory entries and attached audio/photo assets.
- **Weekly albums:** curated groupings of saved items by the week they were created or saved.
- **Voice profiles:** personal voice profiles, consent status and associated portrait; separate from content albums.

### Weekly album behavior

- Albums may be suggested or assembled when enough saved stories/conversations exist; do not create empty albums just to fill the interface.
- Group saved items by calendar week using the user's configured locale/time zone. Display dates consistently with the app's calendar conventions.
- Each album shows a title/date range, item count, cover artwork selected from user-owned content or a neutral generated graphic, and a short contents list.
- The user can open an album and replay any item, or play the album as a queue using the shared Audio Engine.
- Preserve the original audio and narration metadata. Replaying should use the saved audio when available; regenerating with a different narrator is a distinct action and must not overwrite the original.
- Allow rename, remove-from-album, archive and delete actions with clear confirmation for destructive deletion.
- Never automatically retain every conversation. Saving must be explicit or controlled by a clearly disclosed user setting; provide pause/disable, export where supported, and deletion controls.
- If the user has not saved enough material, show a useful empty state explaining how to save a story or conversation.

## 6. Provider-neutral domain model

The following is a logical contract, not a migration request. Reuse existing NAVAYI services and tables where they already fit; inspect actual schema and authorization before proposing migrations.

### Voice profile
- `id`: stable profile ID
- `owner_user_id`: authenticated owner
- `kind`: `builtin` | `custom_design` | `cloned`
- `stable_key`: built-in key when applicable
- `display_name`
- `provider`, `provider_voice_id`: server-only mapping; never expose credentials
- `language`, `capabilities`, `availability`
- `portrait_asset_id` (optional)
- `source_audio_asset_id` (private, optional)
- `consent_record_id` (required for cloning)
- `created_at`, `updated_at`, `deleted_at`

### Voice preferences
- `owner_user_id`, `voice_profile_id`
- supported delivery values such as speed, warmth, emotional intensity, pause density, pronunciation/dialect
- default narrator selection and per-session override
- validate values against provider capabilities; unsupported controls must be hidden or disabled, not simulated as if effective

### House frame assignment
- `owner_user_id`, `frame_slot` (initially 1 or 2), `voice_profile_id`, `updated_at`
- enforce ownership and unique active assignment per slot/profile
- frame association is independent of profile existence and can be reassigned explicitly

### Memory item and album
- Memory item: owner, content type, title, created/saved timestamp, media reference, duration, narrator profile reference, retention state and optional metadata.
- Weekly album: owner, locale/time-zone week key, date range, title and cover reference.
- Album membership: album ID, memory item ID, ordering and optional user pinning.
- Enforce per-user row and storage isolation; no public read access for personal audio, portraits or voice source files.

## 7. Integration with existing NAVAYI architecture

- Reuse the provider-neutral Voice, Library, Memory and Storage service contracts already introduced in the backend layer; do not add a parallel client API.
- Inspect existing Supabase migrations, RLS policies, buckets and Edge Function routes before defining any schema changes.
- Provider API keys and clone operations stay server-side. The client receives only profile metadata and short-lived media URLs.
- Reuse the shared Audio Engine for previews, saved stories, conversations and album queues. Voice preview must not interrupt the current queue without an explicit user action.
- Persist narrator default and per-session override separately.
- Store the narrator/profile ID and generation metadata with each saved audio item so the original voice can be identified later.
- Keep custom profile/portrait state synchronized between Library and the two house frames; Library remains the source of truth.

## 8. Required tests and release gates

### Automated tests
- Four built-in narrator keys and metadata are stable and cannot collide with user-created profiles.
- Voice profile ownership, authorization, consent and deletion are enforced.
- A profile with a portrait displays that portrait only in its assigned frame; no portrait uses a neutral placeholder.
- First two custom profiles can be assigned to two frames; a third profile remains in Library and does not overwrite either frame.
- Removing/reassigning a frame does not delete the voice profile or related memories.
- Unsupported voice controls are not persisted as effective settings.
- Weekly album grouping respects configured time zone and week boundary, excludes unsaved content, and is deterministic.
- Album playback uses the shared Audio Engine and does not overwrite source audio.
- Private audio and portraits cannot be fetched by another user; provider secrets never reach the client.
- Revoked consent blocks future clone generation; deletion and retention states are auditable.

### Manual / provider verification
- Audition all four built-in voices in Persian with the same test passage and human review.
- Verify provider's cloning consent and identity checks, supported languages, storage/retention/deletion, pricing, quotas and commercial-use terms.
- Test upload, preview, profile selection, frame assignment and deletion on Android.
- Test weekly album creation, replay, queue behavior, offline/error states and user-controlled retention.

## 9. Explicitly unresolved decisions

1. Which TTS provider and exact Persian voice IDs meet the four built-in briefs at acceptable quality and cost?
2. Which provider offers voice cloning with adequate consent verification, deletion controls and commercially usable terms?
3. What is the free allowance for custom profiles, voice cloning minutes and storage? Set limits only after provider cost evidence.
4. Should weekly albums be generated only from explicitly saved items (recommended default), or may an opt-in auto-save policy include selected conversation types?
5. What is the exact overflow interaction for more than two custom profiles on the house wall?

## 10. Implementation sequence

1. Audit existing Voice, Library, Memory, Storage contracts and production schema.
2. Write acceptance tests for profile ownership, two-frame assignment and weekly album grouping before implementation.
3. Verify providers and real Persian samples; do not invent voice IDs or claim cloned voices exist.
4. Implement profile metadata and preferences using existing contracts; add migrations only where the audit proves a gap.
5. Implement private audio/portrait storage and consent/deletion lifecycle.
6. Connect the two house frames to Library profile records.
7. Implement saved-item weekly albums and shared Audio Engine replay.
8. Run CI, Android build and physical Galaxy A16 acceptance; report each result separately.

## Approval boundary

This document records the user's latest product direction. It authorizes documentation and read-only architecture audit only. Database migrations, provider selection/purchase, voice cloning, production deployment and feature implementation require a reviewed technical plan and explicit approval.
