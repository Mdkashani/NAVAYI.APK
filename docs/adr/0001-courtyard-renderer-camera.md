# ADR-0001: NAVAYI courtyard renderer and immersive camera

Date: 2026-12-23
Status: Candidate implementation in isolated branch; physical-device acceptance pending

## Decision

Use **Three.js 0.186.1 directly on Expo GLView 58.0.4** for the Android-native scene spike. Do not add React Three Fiber or expo-three to this spike. Keep the scene description, camera controller and light mapping independent of the renderer so the renderer can be replaced without rewriting product logic.

## Rationale

- The app is Expo SDK 58 / React Native 0.88 / React 19.3. The native renderer must work in a custom Android development build, not only in a web preview.
- Three.js provides a direct scene graph, geometry, material, raycasting and camera API.
- Expo GLView supplies the native GL context. A small context adapter is used to initialize Three.js; it must be validated on the target Galaxy A16.
- React Three Fiber is not required for this bounded technical spike. It adds a React renderer integration layer without reducing the native GL validation risk.
- expo-three is intentionally excluded from the dependency graph; the spike uses Three.js directly rather than adopting an adapter whose release/peer compatibility must be maintained separately.

## Implemented in this branch

- `lib/scene/house-scene.ts`: one-storey courtyard scene specification, open cutaway room facades, reflecting pool, iwan, garden, stained glass and nine product-object mappings.
- `components/navayi/three-house-scene.native.tsx`: native GLView + Three.js renderer, low-power settings, no antialiasing/shadows, raycast object selection and camera focus.
- `components/navayi/three-house-scene.web.tsx` and platform fallback: web export remains available without native GL.
- `lib/scene/camera-controller.ts`: central camera state machine, six camera modes, eased transitions, gyroscope smoothing/calibration, bounded yaw/pitch, touch fallback and explicit no-translation/6DoF contract.
- POV control is wired to Reanimated's rotation sensor; touch drag is the fallback when the sensor is unavailable.
- `tests/camera-controller.test.ts` and `tests/house-scene.test.ts` cover deterministic scene/camera behavior.

## Performance guardrails for the spike

- Pixel ratio fixed to 1; antialiasing disabled; no real-time shadows; low-power WebGL context requested.
- No post-processing, reflection probes, dynamic environment maps or high-poly assets in the first scene.
- The garden uses a small number of low-poly meshes.
- The renderer must be measured on the Galaxy A16 before the engine is accepted for the full house.

## Acceptance measurements — not yet observed

| Metric | Required evidence |
|---|---|
| Frame time / FPS | Device trace for overview, object focus and POV; include median and p95 |
| Memory | Before/after scene allocation and after scene disposal |
| Thermal | 10-minute repeated interaction test |
| Battery | 15-minute scene playback test |
| Startup | Cold-start to first rendered frame |
| Interaction | Raycast target accuracy and transition completion |
| Reliability | Repeated mount/unmount, background/foreground and rotation |

No numerical performance result is asserted until it is measured on the target device. A successful Android assemble job proves compilation only; it does not prove that GLView creates a working scene on a physical phone.

## Known gaps

- This branch does not contain a production GLB house asset; the spike builds the scene from low-poly primitives.
- Gyroscope and touch control are wired, but sensor drift, device orientation, calibration UX and real-device responsiveness still require Galaxy A16 testing.
- Living Light's mapping engine and playback-time timeline consumer are wired into the stained-glass meshes, window point lights and pool emissive response. The content-side analysis generator/ingestion job is not implemented yet; items without a timeline remain in their calm base-glass state. Do not request microphone permission to analyze playback.
- The current Expo Audio playlist exposes playback status/progress, not the PCM analysis stream required by Living Light. The Expo sample-listener API is tied to AudioPlayer and Android recording permission; it is not acceptable as a shortcut for playback analysis. Use a precomputed content-analysis timeline or approve a separate audio graph before connecting it.
- Camera movement is actual Three.js camera movement, not an opacity overlay.

## Go / no-go

The candidate renderer is suitable to continue the spike only if the Android APK builds and the physical Galaxy A16 test confirms a stable GL context, correct touch selection and acceptable performance. Do not merge this spike into the Cloud-owned branch or mark the renderer production-ready until those measurements exist.
