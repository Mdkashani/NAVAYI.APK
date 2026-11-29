# NAVAYI delivery tracker

Last updated: 2026-11-29 19:42 UTC

## Delivery target
A tested, installable Android APK for the NAVAYI mobile app. Do not mark a capability complete unless its implementation and build/test evidence exist.

## Latest UI delivery — 2026-11-29
- [x] Added a dedicated NAVAYI screen map reachable from the Home > Tools menu.
- [x] Added 36 individually named screen entries, grouped into six product journeys, each opening a dedicated detail view with screen-specific content and interactive controls.
- [x] Connected the eight Dropbox Grok visual previews to the screen map gallery. These are remote preview URLs, not offline-bundled originals; the app needs network access to display them and the source images still need to be packaged for offline use.
- [ ] The 36-screen map is a navigable high-fidelity first-pass prototype, not proof that all 36 production workflows, backend services, or native feature implementations are complete.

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
- [ ] Confirm the corrected source passes analysis/tests and produces the latest Release APK. Flutter SDK setup, Android generation, dependencies and localization generation succeeded; analysis exposed string-interpolation syntax errors in Create/Player, which were corrected in commits 9ede1f3, 46ead8a and f89b38e. Latest CI run (commit 6c67701): Flutter setup, Android project generation, dependency resolution, localization generation, `flutter analyze` and `flutter test` all succeeded. Debug APK build is in progress; Release APK follows.
- [ ] Download and verify the latest release artifact (the earlier successful APK predates the latest Home/collection UI commits).
- [ ] Replace temporary Dropbox preview links with locally bundled original Grok image files; current screen-map gallery uses network previews only.
- [ ] Import the user's Dropbox audio file (1000006329.mp3) into assets/audio; player is wired to this path but will show a clear missing-asset state until the binary is bundled.
- [ ] Verify app assets and generated Android platform configuration.
- [x] Add owner-scoped Supabase library save/list/delete service and Library UI; Explore collection cards can save to the account library (commits 5927dd6, 393119c, d76fc68).
- [x] Record playback sessions in the private `audio_sessions` table and display listening history in Library; pause, completion and sleep-timer stop close sessions (commits e8caeef, 2ac2760, 6c67701).
- [ ] Validate Library save/delete and listening history against the live Supabase project.
- [ ] Exercise all primary navigation and authentication flows.
- [ ] Produce release APK artifact and verify its download.

## Known constraints / honesty notes
- Eight Grok JPGs and one MP3 are confirmed present in Dropbox /sleep. Dropbox connector can list, preview and create temporary download links, but binary transfer into the GitHub repository has not yet succeeded in this environment. Do not claim these assets are bundled.
- Current narrator choices are labelled demo; no TTS provider has been connected.
- Current collection items are demo placeholders, not a populated streaming catalogue.
- Supabase auth exists in code; provider configuration and real-world sign-in must be verified.
- Crypto payments, production AI generation, audio analysis for Living Light, and admin backend must not be represented as live unless server functions are implemented and tested.


## Screen map (36 planned screens)

### Implemented or first-pass interactive
- [x] 1 Splash
- [x] 2 Onboarding/auth entry (authentication is implemented; dedicated multi-step onboarding remains limited)
- [x] 3 Authentication / sign-up / password reset
- [ ] 4 Personalization questionnaire
- [x] 5 Home
- [x] 6 Explore collections
- [ ] 7 Category detail (modal preview only)
- [ ] 8 Content detail
- [x] 9 Create Studio
- [x] 10 Voice selection (demo voice profiles)
- [ ] 11 Voice customization / real TTS preview
- [x] 12 Mood and environment selection
- [x] 13 Nature sound layer selection and volume controls (audio files not connected)
- [x] 14 Story and soundscape prompt editor
- [x] 15 Creation settings (partial)
- [ ] 16 Real generation and processing
- [x] 17 Configuration preview (not generated media preview)
- [x] 18 Immersive player shell
- [x] 19 Sleep timer
- [ ] 20 Live audio mix engine
- [x] 21 Library with Supabase saved items and listening history
- [ ] 22 My creations detail
- [ ] 23 Presets
- [x] 24 AI assistant UI and backend route (provider secrets need live verification)
- [x] 25 AI conversation
- [x] 26 Profile
- [x] 27 Core settings via language controls
- [x] 28 Independent language settings
- [ ] 29 Notifications
- [ ] 30 Subscription plans screen
- [x] 31 Crypto payment flow (existing screen; live configuration requires verification)
- [x] 32 Crypto payment order / TXID submission
- [x] 33 Admin dashboard (existing screen; admin account required)
- [ ] 34 Content management
- [ ] 35 AI & API management UI (server status route exists; full screen pending)
- [ ] 36 User & subscription management

## Next work order
1. Inspect current GitHub Actions runs and fix build failures.
2. Align CI to produce a release APK.
3. Complete the highest-value user-facing screens and local interactions.
4. Resolve binary asset transfer and integrate audio/images.
5. Rebuild, test and publish the APK artifact.
