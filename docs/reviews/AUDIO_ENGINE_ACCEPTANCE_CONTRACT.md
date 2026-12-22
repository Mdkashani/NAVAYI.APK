# NAVAYI Audio Engine — Independent Acceptance Contract

**Applies to:** Expo SDK 58 / `expo-audio ~58.0.12`  
**Reviewed against:** `navayi-expo-mobile @ 99a27268ca242f23f5871a172fad4a33123952eb`  
**Purpose:** Give Cloud a version-correct implementation and review contract. This is a design/acceptance document, not a claim that audio playback is implemented.

## 1. Architecture decision

Use one app-lifetime playback runtime, not a player created by the Player route.

Preferred layering:

```text
Mini Player / Full Player / Library
              |
       Player Controller
              |
       Shared Player Store
              |
        Audio Engine API
              |
      Expo Audio Adapter
              |
     One AudioPlaylist runtime
```

The Expo adapter should own exactly one `AudioPlaylist` instance for the app's primary queue. It must not create one player per screen or per button press.

Why:
- `useAudioPlayer()` and `useAudioPlaylist()` automatically dispose their native objects when the component unmounts. That is suitable for a screen-scoped player, not a player that must survive route changes.
- SDK 58 exposes `createAudioPlaylist()` for an explicitly managed playlist. It does not dispose automatically; the owner must call `destroy()` when the runtime is permanently torn down.
- The adapter must be created once at the app/root service boundary, shared by Mini Player and Full Player, and disposed exactly once.

Official references:
- https://docs.expo.dev/versions/v58.0.0/sdk/audio/
- https://docs.expo.dev/versions/v58.0.0/sdk/audio/#audiocreateaudioplaylistoptions
- https://docs.expo.dev/versions/v58.0.0/sdk/audio/#audioplaylist

## 2. Version-correct SDK 58 API

The repository pins `expo-audio ~58.0.12`; use the SDK 58 API, not examples from a different SDK.

Relevant APIs:
- `createAudioPlaylist({ sources, loop, updateInterval })`
- `playlist.add(source)`, `playlist.insert(source, index)`, `playlist.remove(index)`, `playlist.clear()`
- `playlist.play()`, `playlist.pause()`, `playlist.next()`, `playlist.previous()`, `playlist.skipTo(index)`
- `playlist.seekTo(seconds)`
- `playlist.setActiveForLockScreen(true, metadata, options)`
- `playlist.updateLockScreenMetadata(metadata)`
- `playlist.destroy()`
- `playlist.addListener("playlistStatusUpdate", listener)`
- `playlist.addListener("trackChanged", listener)`

SDK 58's playlist loop modes are `none`, `single`, and `all`. Map the product's Repeat Off / Repeat Track / Repeat Queue to those exact values.

Do not assume `play()`, `pause()`, or `next()` return Promises; the documented methods return void. `seekTo()` returns a Promise. The adapter should normalize these differences behind its own async/sync-safe contract.

## 3. Track and source contract

Use stable IDs. Do not identify tracks by title.

Minimum domain model:

```ts
type AudioTrack = {
  id: string;
  title: string;
  artist?: string;
  albumTitle?: string;
  artworkUrl?: string;
  durationSeconds?: number;
  source: AudioSourceDescriptor;
};

type AudioSourceDescriptor =
  | { kind: "local"; uri: string }
  | { kind: "remote"; uri: string; headers?: Record<string, string> }
  | { kind: "stream"; uri: string; headers?: Record<string, string> };
```

The Expo adapter maps these descriptors to SDK 58 `AudioSource` values. Remote sources may need signed URLs and request headers. A source URL must not be logged if it contains a signed token.

Queue invariants:
- Each queue entry has a unique stable ID.
- Current index always points to a valid entry, or is -1 when empty.
- A title collision must never cause the wrong track to be treated as the same item.
- Replacing the queue must not create a second runtime.
- An empty or expired source must result in a truthful error/empty state, not a fabricated title.

## 4. Single source of truth

The engine/store owns:
- current track ID and metadata
- queue and current index
- actual playing/paused/loading/buffering/ended/error state
- current time and duration
- repeat mode
- volume
- whether lock-screen controls are active

Mini Player and Full Player are projections of this shared state. Neither screen may keep a second independent copy of playback state.

Progress and duration must come from the runtime status event, not a timer or hardcoded constants. Set a reasonable `updateInterval` (500–1000 ms); avoid a high-frequency React render loop.

## 5. Status mapping

Map SDK 58 `AudioPlaylistStatus` to the product state explicitly:

| SDK status | Engine state |
|---|---|
| `isLoaded === false` | loading |
| `isBuffering === true` | buffering |
| `playing === true` | playing |
| `playing === false` and loaded | paused / ready |
| `didJustFinish === true` | ended / advance queue according to repeat mode |
| thrown/reported source error | error |

Keep `duration === 0` as unknown/not-yet-available; never render it as a valid 0-second track duration.

Listeners must be registered once and removed when the runtime is destroyed. Guard event callbacks with a runtime generation/token so stale events from a replaced source cannot overwrite the current track state.

## 6. Background playback and lock screen

SDK 58 requires both native configuration and runtime audio-session configuration.

Config plugin:
```ts
[
  "expo-audio",
  {
    enableBackgroundPlayback: true,
    enableBackgroundRecording: false
  }
]
```

Runtime configuration:
```ts
await setAudioModeAsync({
  playsInSilentMode: true,
  shouldPlayInBackground: true,
  interruptionMode: "doNotMix"
});
```

Before sustained Android background playback, activate lock-screen controls with real track metadata:
```ts
playlist.setActiveForLockScreen(true, {
  title: track.title,
  artist: track.artist,
  albumTitle: track.albumTitle,
  artworkUrl: track.artworkUrl
});
```

The SDK 58 documentation warns that on Android sustained background playback can stop after approximately three minutes if lock-screen controls are not activated. Therefore a Web Export success is not evidence of background playback.

On Stop/empty queue, clear the lock-screen controls and release the runtime only when the app-level audio service is intentionally disposed. Do not destroy the player on route changes.

## 7. Audio sampling and Living Light — separate scope

Do not request microphone permission merely to make the core Player work.

SDK 58's `useAudioSampleListener` exposes PCM samples for visualization, but the documentation states that Android audio sampling requires `RECORD_AUDIO` and is not supported on all platforms. This permission and platform limitation must be assessed separately before using it for Living Light or waveform visualization.

P0 Player acceptance must not depend on audio sampling. First make playback, progress, seek, queue and lifecycle correct. Any audio-reactive Living Light work must have a separate permission/privacy decision and a fallback for unsupported platforms.

## 8. Required test plan

### Unit tests — fake runtime adapter
- Empty queue state.
- Load one track and play.
- Pause/resume.
- Seek clamped to valid duration.
- Next/previous boundaries.
- Repeat none/single/all.
- Track IDs with duplicate titles.
- Source load failure.
- Expired signed URL / reload failure.
- Status events after queue replacement are ignored.
- Listener cleanup and exactly-once destroy.
- No second runtime on repeated service access.

### Integration tests
- Start from Library; Mini Player and Full Player show the same track.
- Play/Pause from Mini Player changes actual runtime state only.
- Inner Mini Player control does not trigger parent navigation.
- Route changes do not reset playback.
- Queue next/previous and repeat reflect runtime state.
- Empty library produces an actual empty state.
- Runtime error is visible and recoverable.

### Native acceptance
- Build an Android binary with the SDK 58 config plugin.
- Test on a physical Android device: play, lock screen, notification controls, app background, incoming call/audio focus interruption, headphones disconnect/reconnect, resume, stop.
- Verify Android background playback beyond three minutes.
- Do not claim Android verified from TypeScript, unit tests or Web Export alone.

## 9. Release gate

P0 is complete only when:
- A real local/remote test audio source plays through the Expo Audio adapter.
- Mini Player and Full Player share actual engine state.
- Progress/duration/seek are runtime-derived.
- Queue and repeat behavior are tested.
- Listener/runtime cleanup is verified.
- CI is green on the exact commit.
- Android build succeeds.

Background playback and lock-screen support require separate physical-device evidence. Production audio content may remain unavailable; the engine itself may not.

**Reviewer rule:** any sample title, static duration, fake waveform, local-only Play/Pause boolean, or unverified Android background claim keeps the Player marked incomplete.
