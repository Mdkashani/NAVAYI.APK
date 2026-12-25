# NAVAYI audio-analysis timeline contract

The mobile renderer consumes **precomputed playback analysis**, not microphone input.

## Record format

Each published audio item may contain an optional `analysisTimeline` JSON array. Points are ordered by `timeSeconds` and contain normalized values from 0 to 1:

```json
[
  { "timeSeconds": 0.0, "rms": 0.08, "low": 0.12, "mid": 0.20, "high": 0.05, "transient": 0.0 },
  { "timeSeconds": 0.25, "rms": 0.21, "low": 0.38, "mid": 0.24, "high": 0.10, "transient": 0.34 }
]
```

- `rms`: short-window root-mean-square energy.
- `low`, `mid`, `high`: normalized energy in the agreed low/mid/high frequency bands.
- `transient`: normalized onset/attack strength.
- Points should be sampled at 4–10 Hz; do not store raw PCM.
- The API returns at most 10,000 points per content item.
- The app interpolates between adjacent points using the actual audio playback time.
- Missing/invalid timelines deliberately produce a calm base-glass state; the app does not synthesize fake music activity.

## Generating a timeline

The repository includes an offline generator. Install FFmpeg on the content-ingestion machine, then run:

```bash
pnpm audio:analyze ./input-track.mp3 ./analysis-timeline.json
```

The command decodes the track to mono 22.05 kHz PCM, computes 4,096-sample FFT windows (about 5.38 analysis points per second), and writes the JSON timeline. It does not upload the file or publish content. Review the output and attach it to the content record through the approved ingestion workflow.

## Storage

- Regional MySQL: `audio_contents.analysisTimeline` JSON.
- Supabase: `audio_contents.analysis_timeline` JSONB.
- The same logical shape is returned to mobile as `analysisTimeline`.

## Privacy and platform constraints

- No microphone permission is requested for playback analysis.
- Do not use a microphone sample listener to inspect audio that NAVAYI itself is playing.
- The content ingestion pipeline must calculate this metadata before publishing an item. That producer/worker is not yet implemented; until then the renderer remains in the base-glass state for items without a timeline.
- Never treat the analysis as emotion, mental-state or user-profile inference.

## Acceptance

- Validate timeline ordering, numeric bounds, duration coverage and maximum point count at ingestion.
- Compare rendered light against known test audio on a physical Android device.
- Verify silence remains calm, transitions are smoothed, timer fade is independent, and battery/thermal cost is acceptable.
