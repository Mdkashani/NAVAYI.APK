import { describe, expect, it } from "vitest";
import { CameraController, DEFAULT_CAMERA_POSES } from "../lib/scene/camera-controller";

describe("CameraController", () => {
  it("interpolates camera transitions instead of using an overlay", () => {
    const camera = new CameraController();
    camera.transitionTo("FIRST_PERSON", DEFAULT_CAMERA_POSES.FIRST_PERSON, 1000);
    camera.update(500);
    const snapshot = camera.getSnapshot();
    expect(snapshot.transitionProgress).toBeCloseTo(0.5);
    expect(snapshot.pose.position.x).toBeCloseTo((DEFAULT_CAMERA_POSES.HOUSE_OVERVIEW.position.x + DEFAULT_CAMERA_POSES.FIRST_PERSON.position.x) / 2);
    expect(snapshot.isTransitioning).toBe(true);
    camera.update(500);
    expect(camera.getSnapshot()).toMatchObject({ mode: "FIRST_PERSON", isTransitioning: false, transitionProgress: 1 });
  });

  it("applies reduced-motion transitions immediately", () => {
    const camera = new CameraController({ reduceMotion: true });
    camera.transitionTo("SLEEP_POV", DEFAULT_CAMERA_POSES.SLEEP_POV, 1200);
    expect(camera.getSnapshot()).toMatchObject({ mode: "SLEEP_POV", isTransitioning: false, transitionProgress: 1 });
    expect(camera.getSnapshot().pose.position).toEqual(DEFAULT_CAMERA_POSES.SLEEP_POV.position);
  });

  it("calibrates and smooths gyroscope orientation with bounded pitch", () => {
    const camera = new CameraController();
    camera.transitionTo("FIRST_PERSON", DEFAULT_CAMERA_POSES.FIRST_PERSON, 0);
    camera.calibrate({ yaw: 1, pitch: 0.2, roll: 0 });
    camera.updateOrientation({ yaw: 1.4, pitch: 8, roll: 0.1 }, 16);
    const snapshot = camera.getSnapshot();
    expect(snapshot.sensorYaw).toBeGreaterThan(0);
    expect(snapshot.sensorPitch).toBeLessThanOrEqual(1.2);
    expect(snapshot.sensorPitch).toBeGreaterThanOrEqual(-1.2);
    expect(snapshot.sensorPitch).toBeLessThan(1.2);
  });

  it("supports touch fallback and recentering without claiming 6DoF", () => {
    const camera = new CameraController({ sensorAvailable: false });
    camera.transitionTo("FIRST_PERSON", DEFAULT_CAMERA_POSES.FIRST_PERSON, 0);
    camera.applyTouchDelta(0.2, -0.1);
    expect(camera.getSnapshot().sensorYaw).toBeCloseTo(0.2);
    expect(camera.getSnapshot().sensorPitch).toBeCloseTo(-0.1);
    camera.recenter();
    expect(camera.getSnapshot()).toMatchObject({ sensorYaw: 0, sensorPitch: 0, sensorAvailable: false });
    expect(camera.getSnapshot().supportsTranslation).toBe(false);
  });
  it("reports unavailable sensors so the UI can use touch fallback", () => {
    const camera = new CameraController();
    camera.setSensorAvailable(false);
    expect(camera.getSnapshot().sensorAvailable).toBe(false);
  });

});
