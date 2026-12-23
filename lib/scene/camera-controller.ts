export type CameraMode = "HOUSE_OVERVIEW" | "THIRD_PERSON" | "OBJECT_FOCUS" | "FIRST_PERSON" | "SLEEP_POV" | "MEMORY_POV";
export type Vector3 = { x: number; y: number; z: number };
export type CameraPose = { position: Vector3; target: Vector3 };
export type Orientation = { yaw: number; pitch: number; roll: number };
export type CameraSnapshot = {
  mode: CameraMode;
  pose: CameraPose;
  targetPose: CameraPose;
  transitionProgress: number;
  isTransitioning: boolean;
  sensorYaw: number;
  sensorPitch: number;
  sensorAvailable: boolean;
  supportsTranslation: false;
};

export const DEFAULT_CAMERA_POSES: Record<CameraMode, CameraPose> = {
  HOUSE_OVERVIEW: { position: { x: 6.2, y: 5.2, z: 7.4 }, target: { x: 0, y: 0.6, z: 0 } },
  THIRD_PERSON: { position: { x: 3.8, y: 2.4, z: 4.2 }, target: { x: 0, y: 1.1, z: 0 } },
  OBJECT_FOCUS: { position: { x: 1.7, y: 1.8, z: 2.1 }, target: { x: 0, y: 1.1, z: 0 } },
  FIRST_PERSON: { position: { x: 0, y: 1.65, z: 0 }, target: { x: 0, y: 1.65, z: -1 } },
  SLEEP_POV: { position: { x: 0, y: 1.35, z: 0 }, target: { x: 0, y: 1.25, z: -1 } },
  MEMORY_POV: { position: { x: 0, y: 1.6, z: 0 }, target: { x: 0, y: 1.6, z: -1 } },
};

const POV_MODES = new Set<CameraMode>(["FIRST_PERSON", "SLEEP_POV", "MEMORY_POV"]);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const interpolateVector = (a: Vector3, b: Vector3, t: number): Vector3 => ({
  x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t),
});
const interpolatePose = (a: CameraPose, b: CameraPose, t: number): CameraPose => ({
  position: interpolateVector(a.position, b.position, t),
  target: interpolateVector(a.target, b.target, t),
});
const normalizeAngle = (angle: number) => {
  let value = angle;
  while (value > Math.PI) value -= Math.PI * 2;
  while (value < -Math.PI) value += Math.PI * 2;
  return value;
};

export class CameraController {
  private snapshot: CameraSnapshot;
  private reduceMotion: boolean;
  private transitionStart: CameraPose;
  private transitionDurationMs = 0;
  private elapsedMs = 0;
  private baseline: Orientation = { yaw: 0, pitch: 0, roll: 0 };
  private targetMode: CameraMode;
  constructor(options: { reduceMotion?: boolean; sensorAvailable?: boolean } = {}) {
    const initialPose = DEFAULT_CAMERA_POSES.HOUSE_OVERVIEW;
    this.reduceMotion = options.reduceMotion ?? false;
    this.targetMode = "HOUSE_OVERVIEW";
    this.transitionStart = initialPose;
    this.snapshot = {
      mode: "HOUSE_OVERVIEW", pose: initialPose, targetPose: initialPose, transitionProgress: 1,
      isTransitioning: false, sensorYaw: 0, sensorPitch: 0,
      sensorAvailable: options.sensorAvailable ?? true, supportsTranslation: false,
    };
  }
  getSnapshot = (): CameraSnapshot => this.snapshot;
  transitionTo(mode: CameraMode, targetPose: CameraPose = DEFAULT_CAMERA_POSES[mode], durationMs = 700): void {
    this.targetMode = mode;
    this.transitionStart = this.snapshot.pose;
    this.elapsedMs = 0;
    this.transitionDurationMs = Math.max(0, durationMs);
    if (this.reduceMotion || this.transitionDurationMs === 0) {
      this.snapshot = { ...this.snapshot, mode, pose: targetPose, targetPose, transitionProgress: 1, isTransitioning: false };
      return;
    }
    this.snapshot = { ...this.snapshot, targetPose, transitionProgress: 0, isTransitioning: true };
  }
  update(deltaMs: number): void {
    if (!this.snapshot.isTransitioning) return;
    this.elapsedMs = Math.min(this.transitionDurationMs, this.elapsedMs + Math.max(0, deltaMs));
    const linear = this.transitionDurationMs === 0 ? 1 : this.elapsedMs / this.transitionDurationMs;
    const eased = linear * linear * (3 - 2 * linear);
    const complete = linear >= 1;
    this.snapshot = {
      ...this.snapshot,
      mode: complete ? this.targetMode : this.snapshot.mode,
      pose: interpolatePose(this.transitionStart, this.snapshot.targetPose, eased),
      transitionProgress: linear,
      isTransitioning: !complete,
    };
  }
  calibrate(orientation: Orientation): void {
    this.baseline = orientation;
    this.snapshot = { ...this.snapshot, sensorYaw: 0, sensorPitch: 0 };
  }
  updateOrientation(orientation: Orientation, deltaMs = 16): void {
    if (!this.snapshot.sensorAvailable || (!POV_MODES.has(this.snapshot.mode) && !POV_MODES.has(this.targetMode))) return;
    const alpha = 1 - Math.exp(-Math.max(1, deltaMs) / 80);
    const yaw = clamp(normalizeAngle(orientation.yaw - this.baseline.yaw), -1.35, 1.35);
    const pitch = clamp(orientation.pitch - this.baseline.pitch, -1.2, 1.2);
    this.snapshot = {
      ...this.snapshot,
      sensorYaw: lerp(this.snapshot.sensorYaw, yaw, alpha),
      sensorPitch: lerp(this.snapshot.sensorPitch, pitch, alpha),
    };
  }
  applyTouchDelta(yawDelta: number, pitchDelta: number): void {
    if (!Number.isFinite(yawDelta) || !Number.isFinite(pitchDelta)) return;
    this.snapshot = {
      ...this.snapshot,
      sensorYaw: clamp(this.snapshot.sensorYaw + yawDelta, -1.35, 1.35),
      sensorPitch: clamp(this.snapshot.sensorPitch + pitchDelta, -1.2, 1.2),
    };
  }
  setSensorAvailable(available: boolean): void {
    this.snapshot = { ...this.snapshot, sensorAvailable: available };
    if (!available) this.snapshot = { ...this.snapshot, sensorYaw: 0, sensorPitch: 0 };
  }
  recenter(): void {
    this.baseline = { yaw: 0, pitch: 0, roll: 0 };
    this.snapshot = { ...this.snapshot, sensorYaw: 0, sensorPitch: 0 };
  }
  setReduceMotion(enabled: boolean): void {
    this.reduceMotion = enabled;
    if (enabled && this.snapshot.isTransitioning) {
      this.snapshot = { ...this.snapshot, mode: this.targetMode, pose: this.snapshot.targetPose, transitionProgress: 1, isTransitioning: false };
    }
  }
}
