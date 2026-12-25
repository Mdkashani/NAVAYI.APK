# NAVAYI Rebuild Audit & Checklist

Baseline branch: `main`
Baseline commit: `37cc7e1932571db8582c77afcbffabf6969cb73a`
Working branch: `rebuild/clean-architecture`
Backup branch: `backup/pre-rebuild-2026-12-04`

## Verified working baseline
- [x] Flutter CI completed successfully on baseline commit.
- [x] Flutter analyze and automated tests completed successfully on baseline commit.
- [x] Release APK build step completed successfully on baseline commit.
- [ ] APK artifact upload: blocked by GitHub Actions artifact storage quota; this is not an APK compilation failure.
- [x] Existing intro-audio controller and automated tests are present.
- [x] Localization source files and generated-localization workflow are present.
- [x] Supabase Edge Function source is present; live production configuration is not verified here.

## Confirmed incomplete / requires implementation or live verification
- [ ] Living Light: replace simple pulse behavior with real audio-reactive analysis.
- [ ] Mixer: implement actual audio routing/mixing; current controls are prompt weights, not a sound mixer.
- [ ] Ambient soundscape: replace short static loop with a real layered/dynamic soundscape.
- [ ] Cinematic UI and motion: complete visual redesign and verify on-device.
- [ ] Localization: audit every visible screen and RTL/LTR behavior across all 12 active locales.
- [ ] Payments: verify subscription state machine and provider integration; PayPal remains disabled and crypto activation is not proven live.
- [ ] Backend security: audit Supabase RLS, Storage policies, quotas, secrets, and Edge Function authorization.
- [ ] TTS: configure provider secrets securely and run real end-to-end voice tests.
- [ ] App icon / calligraphic logo: integrate the approved original artwork without altering the calligraphy.
- [ ] Device QA: verify login, onboarding, audio lifecycle, navigation, persistence, accessibility, and release APK on a physical Android device.
- [ ] Add and verify a committed `pubspec.lock` so dependency resolution is reproducible.
- [ ] Decide whether to commit the Android platform project; the current release workflow generates it dynamically, while the repository has no tracked `android/` directory.

## Repository size audit
- Baseline tree: 82 tracked files, approximately 1,149,110 bytes of file content.
- Largest tracked file: original intro MP3 at approximately 579,476 bytes.
- No build/, .dart_tool/, APK, AAB, or generated Android build output was found in the tracked tree snapshot.
- No `pubspec.lock` or tracked `android/` platform directory exists in the baseline; the APK workflow creates Android files dynamically.
- The source repository is already small; deleting source assets or locale fallback files would save little and risks breaking functionality.
- GitHub Actions artifacts are separate from Git repository size and are the known storage-quota pressure point.
- Current first-page inventory: 100 artifacts totaling approximately 5.28 GiB (debug APK artifacts ~3.98 GiB; release APK artifacts ~1.25 GiB; other Android release artifacts ~50.8 MiB). This is the actual storage-quota problem, not source files in the Git tree.
- The connected GitHub toolset in this session exposes artifact listing/download but no artifact-delete action; no artifact has been deleted.

## Cleanup policy
- [x] Add ignore rules for local build output, APK/AAB files, Android local properties, keystores, and environment files.
- [x] Remove the confirmed-unused duplicate `NavayiAudioService` implementation (`lib/core/audio/navayi_audio_service.dart`); repository code search found no references to the class. The active intro controller remains on audioplayers, and just_audio remains a required dependency for the immersive player.
- [ ] Continue removing only verified unused files after reference search and test confirmation.
- [ ] Reduce duplicate workflow triggers and retain only necessary build artifacts.
- [ ] Delete obsolete GitHub Actions artifacts after confirming the supported deletion path and preserving the latest known-good release artifact.
- [ ] Re-run CI and Release APK build after each cleanup batch.

## Files deliberately preserved
- Original intro music asset.
- Locale fallback files (including `app_es.arb` and `app_zh.arb`).
- Existing audio controller and its tests.
- Existing Supabase function and setup/security documentation.
- Existing workflow and test coverage until replacement is verified.

## Change log
- 2026-12-04: Created isolated rebuild branch from the verified baseline.
- 2026-12-04: Hardened `.gitignore` against generated build outputs and accidental secret/keystore commits.
- No application source files or user assets have been deleted in this audit pass.

- 2026-12-04: Identified missing dependency lockfile and untracked Android platform project as reproducibility risks; added them to the checklist.
- 2026-12-04: Cached the SharedPreferences future in NavayiApp to prevent a new preference-loading future on every rebuild; added a guard against duplicate concurrent profile synchronization.
- 2026-12-04: Deleted the unreferenced duplicate NavayiAudioService source file after repository-wide code search; retained just_audio because the immersive player uses it.

- 2026-12-04: Measured 100 listed Actions artifacts at approximately 5.28 GiB; deletion remains pending because no delete operation is exposed by the active GitHub connection.


## Latest verified CI result
- [x] Workflow run `47384564982` on the rebuild branch completed successfully.
- [x] Flutter setup, dependency installation, localization generation, static analysis, and automated tests all completed with success.
- [x] This confirms the tested commit passed CI; it does not certify live Supabase/TTS credentials, physical-device behavior, payment activation, or final release readiness.

## Additional implementation update
- 2026-12-04: Hardened `NavayiApp._rememberUser`: the in-flight synchronization guard is now released in `finally`, local persistence and remote synchronization failures are handled separately, and the locally saved user marker is updated only after local persistence succeeds.
- 2026-12-04: Reused the cached SharedPreferences future in locale selection to avoid creating an independent preferences lookup.

- [x] Reuse the cached SharedPreferences future when changing the selected language.
- [x] Ensure user-profile synchronization always releases its in-flight guard, including local preference failures.
- [x] Separate local session persistence from remote profile sync failures so temporary backend errors do not block navigation.
- [ ] Verify the latest user-persistence hardening with a fresh CI run.

## Localization integrity repair
- [x] Audited all 12 active ARB files for key count, locale marker, and foreign-script contamination.
- [x] Repaired Turkish, Italian, Korean, and Hindi files where the final 82 keys had been copied from the next locale.
- [x] Rebuilt the Simplified Chinese active locale and fallback strings that contained Japanese/Hindi text.
- [x] Corrected the remaining Hindi strings that had been left in Korean.
- [x] Confirmed all 12 active locale files contain 170 entries and their expected dominant writing systems; this is a source-level audit, not a visual device test.
- [ ] Verify Flutter localization generation and full test suite after the repairs.

## CI reliability
- [x] Run CI on pushes to `rebuild/clean-architecture`, not only `main`.
- [x] Cancel superseded CI runs to reduce duplicate builds and notification noise.

- [x] Add an automated localization integrity regression test for all 12 active locales: locale marker, complete key parity, and obvious foreign-script contamination.

## Release build validation
- [x] Run the Release APK compilation workflow on the isolated rebuild branch.
- [x] Skip artifact upload on the rebuild branch so validation does not consume the already-exhausted Actions artifact quota.
- [ ] Verify the Release APK build job succeeds on the current rebuild head.
- [ ] Preserve artifact upload for main only, after the old artifact quota is resolved.

## Player source correctness
- [x] Stop using the bundled intro track as the immersive player's content source.
- [x] Load the newest playable item from the signed-in user's private Library and obtain a time-limited signed URL.
- [x] Record playback sessions against the actual generated content ID and content type.
- [x] Loop ambient items only; do not loop story narration.
- [x] Add localized empty-library messaging across active locales and fallback ARB files.
- [ ] Verify playback against a real generated audio item and live Storage permissions.

- [x] Add the localized `playerNoSavedAudio` message to all 12 active locales and both Spanish/Chinese fallback ARB files.

- [x] Latest rebuild-branch CI run `47391706983` completed successfully on commit `354d4514fe703bd06d67df2088b8373e2a3b7417`: Flutter setup, dependency installation, localization generation, static analysis, and all automated tests passed.
- [ ] Release APK build run `47391492232` is still running its APK compilation step; artifact upload is intentionally skipped on the rebuild branch to avoid the exhausted Actions storage quota.


## Ordered execution batch 1 — 2026-12-04

### 1. Repository and CI baseline
- [x] Confirmed working branch head: `2a43f077eab42f36e6f5e9209356479f5ac75edc`.
- [x] Confirmed latest Flutter CI run `47392965437` on that exact head completed successfully: project structure, Flutter setup, dependency installation, localization generation, static analysis, and tests all passed.
- [ ] Release APK build on this exact head and physical-device installation remain unverified.

### 2. Intro music sequence source audit
- [x] Confirmed the intro controller uses the original bundled asset and fixed volume 0.65.
- [x] Confirmed the completion handler is designed to start exactly two plays and stop after the second natural completion.
- [x] Confirmed automated tests cover two plays, fixed volume, lifecycle resume, in-flight stop, and repeated stop.
- [ ] Physical-device verification of actual completion events and timing remains open.

### 3. Audio lifecycle source audit
- [x] Confirmed app lifecycle callbacks pause/resume the intro controller.
- [x] Confirmed the Workspace stops intro audio after its first post-frame callback.
- [ ] Verify on-device behavior across background/foreground transitions, incoming calls, screen lock, and slow startup.
- [ ] Review completion-event races during lifecycle transitions before declaring this closed.

### 4. Player and Living Light source audit
- [x] Confirmed immersive player loads saved Library content through the content service rather than using the intro track.
- [ ] Current Living Light remains a simple playback-driven pulse, not audio-spectrum-reactive visualization.
- [ ] Current player UI exposes a single-player volume control; independent narrator/music/ambient channels and a real mixer are not implemented.
- [ ] Current ambient playback is not yet a multi-layer dynamic soundscape.

### 7. VoiceStudio.sh provider evaluation
- [x] Reviewed official VoiceStudio documentation on 2026-12-04.
- [x] Confirmed the local API is OpenAI-compatible and listens on the user's own machine (default port 3900).
- [x] Confirmed the Cloud API is early access and the public API is not generally released; public terms state Cloud API keys and public API use are not available in the current public release.
- [ ] Do not integrate VoiceStudio as NAVAYI's production cloud TTS provider unless a supported hosted endpoint and API credential become available, or a separately managed server is provisioned.
- [ ] If self-hosted later, verify hardware capacity, uptime, security, model/voice licenses, and AGPL-3.0 obligations before commercial deployment.
- Decision: retain VoiceStudio as a candidate for self-hosted voice generation and offline content production; do not make NAVAYI's Android app depend on a developer's localhost API.


## Ordered execution batch 1 — live progress update (2026-12-05)

### 1. Repository and CI baseline
- [x] Re-checked the isolated rebuild branch and open Draft PR; main remains unchanged.
- [x] Confirmed CI run `47412393494` passed on the prior branch head `d4cf6715e466128d3e752b2aee8ffdf5e840a1f5`.
- [ ] CI for the new audio-race fix commits must pass before these code changes are considered validated.
- [ ] Release APK on the new head and physical-device installation remain unverified.

### 2. Intro music sequence
- [x] Audited fixed-volume, original-asset, exactly-two-natural-plays implementation and existing automated tests.
- [x] Added a regression guard: completion events received while lifecycle-paused are deferred until foreground resume, preventing a stale completion callback from restarting audio in the background.
- [x] Added an automated regression test for that race.
- [ ] Await CI for the new regression test.
- [ ] Physical-device verification remains open.

### 3. Audio lifecycle
- [x] Source audit of pause/resume and workspace stop lifecycle.
- [x] Added handling for a completion event arriving during lifecycle pause.
- [ ] Device checks for lock screen, app switching, incoming calls, and slow startup remain open.

### 4. Player and Living Light
- [x] Confirmed Library-backed signed-URL playback and content-linked session recording in source.
- [ ] Live Storage playback and session persistence remain unverified.
- [ ] Spectrum-reactive Living Light is not implemented.
- [ ] Independent narrator/music/ambient mixer is not implemented.
- [ ] Multi-layer dynamic soundscape is not implemented.

### 7. VoiceStudio.sh
- [x] Evaluated the published docs and recorded the self-hosted/offline-content decision.
- [ ] Production cloud integration remains blocked until a supported hosted API and credential are publicly available or a managed host is provisioned.


### CI follow-up for audio lifecycle regression
- [ ] CI run `47469529101` failed on commit `58978c1546fbcc7abd53e2e1727383b38b3fd09a`; the connected GitHub job response exposed no step details or downloadable logs, so the failure cause is not established.
- [ ] A failed-job rerun was requested (attempt 2); it also returned failure without step details.
- [ ] Do not mark the lifecycle race regression as CI-validated until a run exposes successful analyze and test steps.
