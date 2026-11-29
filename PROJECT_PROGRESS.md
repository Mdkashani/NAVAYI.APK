# NAVAYI delivery tracker

Last updated: 2026-11-29 19:30 UTC

## Delivery target
A tested, installable Android APK for the NAVAYI mobile app. Do not mark a capability complete unless its implementation and build/test evidence exist.

## Completed in repository
- [x] Existing Flutter app and Supabase authentication reviewed.
- [x] Five-tab bottom navigation retained.
- [x] Create Studio first-pass screen retained.
- [x] Immersive cosmic Home redesign committed (commit bd081f5).
- [x] Build Explore's six visual sound-world collections with a route into Create Studio (commit bc9289b).
- [x] Replace Profile placeholder with separate app, narrator and AI conversation language controls (commit c47fbc3).
- [x] Align shared theme tokens with Living Aurora palette (commit a490735).
- [x] Add Living Light enable/intensity controls, independent ambient-layer volume controls, a story/soundscape prompt editor and a configuration preview to Create Studio; live generation and individual sound files remain unconnected (commits 9b57dad, df86e3a, e434d43, 75bfb9b).
- [x] Add immersive audio player UI, playback controls, volume, Living Light toggle and sleep timer (commit ab45146); Home start-session now opens it (commit 7db7416).
- [x] Point intro and immersive player playback to the user's Dropbox MP3 filename; asset binary itself is still pending transfer (commit 93944c6).
- [x] Record exact Dropbox audio/image asset manifests in the repository (commits d80e101 and 820819c).
- [x] Configure CI to cancel superseded builds and prioritize the latest APK (commit f6f029a).
- [x] Android Release APK successfully built once by GitHub Actions (artifact 26.6 MB; run 46297824716; based on pre-Home-redesign commit c3bf282).
- [x] Existing Flutter CI consolidated to build both debug and release APKs; duplicate workflow removed (commit 1ac7735).

## In progress
- [ ] Confirm the latest post-redesign CI run succeeds and inspect analyzer/build logs. Latest source commit df86e3a is queued for CI; earlier runs were cancelled by newer commits before reaching analysis.
- [ ] Download and verify the latest release artifact (the earlier successful APK predates the latest Home/collection UI commits).
- [ ] Complete Home/Create design using the eight Grok reference images; visual motifs are currently approximated in code, but original binaries are not yet bundled.
- [ ] Import the user's Dropbox audio file (1000006329.mp3) into assets/audio; player is wired to this path but will show a clear missing-asset state until the binary is bundled.
- [ ] Verify app assets and generated Android platform configuration.
- [x] Add owner-scoped Supabase library save/list/delete service and Library UI; Explore collection cards can save to the account library (commits 5927dd6, 393119c, d76fc68).
- [x] Record playback sessions in the private `audio_sessions` table and display listening history in Library (commits e8caeef, 2ac2760).
- [ ] Validate Library save/delete and listening history against the live Supabase project.
- [ ] Exercise all primary navigation and authentication flows.
- [ ] Produce release APK artifact and verify its download.

## Known constraints / honesty notes
- Eight Grok JPGs and one MP3 are confirmed present in Dropbox /sleep. Dropbox connector can list, preview and create temporary download links, but binary transfer into the GitHub repository has not yet succeeded in this environment. Do not claim these assets are bundled.
- Current narrator choices are labelled demo; no TTS provider has been connected.
- Current collection items are demo placeholders, not a populated streaming catalogue.
- Supabase auth exists in code; provider configuration and real-world sign-in must be verified.
- Crypto payments, production AI generation, audio analysis for Living Light, and admin backend must not be represented as live unless server functions are implemented and tested.

## Next work order
1. Inspect current GitHub Actions runs and fix build failures.
2. Align CI to produce a release APK.
3. Complete the highest-value user-facing screens and local interactions.
4. Resolve binary asset transfer and integrate audio/images.
5. Rebuild, test and publish the APK artifact.
