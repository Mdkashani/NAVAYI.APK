import { GLView, type ExpoWebGLRenderingContext } from "expo-gl";
import * as THREE from "three";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { SensorType, useAnimatedSensor, useReducedMotion } from "react-native-reanimated";

import { COLORS } from "@/constants/navayi";
import { CameraController } from "@/lib/scene/camera-controller";
import { HOUSE_SCENE, type HouseFeature, type HouseObject } from "@/lib/scene/house-scene";
import { getAnalysisFrameAtTime, LivingLightEngine } from "@/lib/living-light-engine";
import { usePlayerState } from "@/lib/player-store";

type Props = { onFeaturePress?: (feature: HouseFeature) => void; height?: number };

function createGeometry(object: HouseObject): THREE.BufferGeometry {
  if (object.geometry === "cylinder") return new THREE.CylinderGeometry(object.size.width / 2, object.size.depth / 2, object.size.height, 18);
  if (object.geometry === "arch") {
    const shape = new THREE.Shape();
    const half = object.size.width / 2;
    const base = -object.size.height / 2;
    shape.moveTo(-half, base);
    shape.lineTo(-half, object.size.height * 0.18);
    shape.absarc(0, object.size.height * 0.18, half, Math.PI, 0, true);
    shape.lineTo(half, base);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: object.size.depth, bevelEnabled: false, curveSegments: 12 });
  }
  return new THREE.BoxGeometry(object.size.width, object.size.height, object.size.depth);
}

function createMaterial(object: HouseObject): THREE.Material {
  const color = new THREE.Color(object.color);
  if (object.material === "water") return new THREE.MeshPhysicalMaterial({ color, roughness: 0.16, metalness: 0.2, transparent: true, opacity: 0.78, clearcoat: 0.7 });
  if (object.material === "stained-glass") return new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.82, emissive: color, emissiveIntensity: 0.18, transmission: 0.22 });
  if (object.material === "greenery") return new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  return new THREE.MeshStandardMaterial({ color, roughness: object.material === "metal" ? 0.35 : 0.78, metalness: object.material === "metal" ? 0.55 : 0.04, transparent: (object.opacity ?? 1) < 1, opacity: object.opacity ?? 1 });
}

export default function ThreeHouseScene({ onFeaturePress, height = 340 }: Props) {
  const player = usePlayerState();
  const playerRef = useRef(player);
  const lightEnginesRef = useRef(new Map<string, LivingLightEngine>());
  const [ready, setReady] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isPov, setIsPov] = useState(false);
  const rotation = useAnimatedSensor(SensorType.ROTATION, { interval: 50, adjustToInterfaceOrientation: true });
  const reduceMotion = useReducedMotion();
  const touchPositionRef = useRef<{ x: number; y: number } | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const interactiveRef = useRef<THREE.Object3D[]>([]);
  const controllerRef = useRef(new CameraController());
  const frameRef = useRef<number | null>(null);
  const animateRef = useRef<(() => void) | null>(null);
  const sizeRef = useRef({ width: 1, height: 1 });
  const lastFrameRef = useRef(0);
  const pendingFeatureRef = useRef<HouseFeature | null>(null);
  const callbackRef = useRef(onFeaturePress);

  useEffect(() => { callbackRef.current = onFeaturePress; }, [onFeaturePress]);
  useEffect(() => { playerRef.current = player; }, [player]);
  useEffect(() => { controllerRef.current.setReduceMotion(reduceMotion); }, [reduceMotion]);
  useEffect(() => {
    controllerRef.current.setSensorAvailable(rotation.isAvailable);
    if (!rotation.isAvailable) return;
    let sensorTimer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (sensorTimer !== null) return;
      sensorTimer = setInterval(() => {
        const sample = rotation.sensor.value;
        controllerRef.current.updateOrientation({ yaw: sample.yaw, pitch: sample.pitch, roll: sample.roll }, 50);
      }, 50);
    };
    const stop = () => {
      if (sensorTimer !== null) clearInterval(sensorTimer);
      sensorTimer = null;
    };
    if (AppState.currentState === "active") start();
    const subscription = AppState.addEventListener("change", (state) => state === "active" ? start() : stop());
    return () => { stop(); subscription.remove(); };
  }, [rotation.isAvailable]);

  const onContextCreate = useCallback((gl: ExpoWebGLRenderingContext) => {
    try {
      const width = gl.drawingBufferWidth;
      const heightPx = gl.drawingBufferHeight;
      const canvas = {
        width,
        height: heightPx,
        clientHeight: heightPx,
        style: {},
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        getContext: () => gl,
      } as unknown as HTMLCanvasElement;
      sizeRef.current = { width, height: heightPx };
      const renderer = new THREE.WebGLRenderer({ canvas, context: gl as unknown as WebGLRenderingContext, antialias: false, alpha: false, powerPreference: "low-power" });
      renderer.setPixelRatio(1);
      renderer.setSize(width, heightPx, false);
      renderer.setClearColor(new THREE.Color(COLORS.ink), 1);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(COLORS.ink);
      scene.fog = new THREE.Fog(COLORS.ink, 13, 30);
      const camera = new THREE.PerspectiveCamera(36, width / Math.max(1, heightPx), 0.1, 80);
      const ambient = new THREE.HemisphereLight("#EFE5D2", "#102A4D", 1.65);
      const keyLight = new THREE.DirectionalLight("#F5DDAA", 2.0);
      keyLight.position.set(-5, 9, 6);
      const fillLight = new THREE.PointLight("#42C6C3", 0.7, 16);
      fillLight.position.set(0, 3.4, 0);
      scene.add(ambient, keyLight, fillLight);

      const interactive: THREE.Object3D[] = [];
      const glassMeshes = new Map<string, THREE.Mesh>();
      const glassLights = new Map<string, THREE.PointLight>();
      let waterMesh: THREE.Mesh | null = null;
      for (const object of HOUSE_SCENE.objects) {
        const mesh = new THREE.Mesh(createGeometry(object), createMaterial(object));
        mesh.position.set(object.position.x, object.position.y, object.position.z);
        if (object.geometry === "arch") mesh.rotation.y = Math.PI;
        mesh.userData.houseObjectId = object.id;
        mesh.userData.feature = object.feature;
        mesh.userData.label = object.label;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        scene.add(mesh);
        if (object.material === "stained-glass") {
          lightEnginesRef.current.set(object.id, new LivingLightEngine(object.color));
          glassMeshes.set(object.id, mesh);
          const paneLight = new THREE.PointLight(object.color, 0.2, 6.5, 2);
          paneLight.position.set(object.position.x * 0.82, object.position.y, object.position.z);
          scene.add(paneLight);
          glassLights.set(object.id, paneLight);
        }
        if (object.id === "central-pool") waterMesh = mesh;
        if (object.feature) interactive.push(mesh);
        if (object.geometry === "garden") {
          for (let index = 0; index < 5; index++) {
            const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + (index % 2) * 0.08, 1), new THREE.MeshStandardMaterial({ color: index % 2 ? "#527A5A" : "#6B8C61", roughness: 0.95 }));
            shrub.position.set(object.position.x - 0.8 + index * 0.38, 0.28, object.position.z + (index % 2 ? 0.35 : -0.25));
            scene.add(shrub);
          }
        }
      }

      sceneRef.current = scene;
      cameraRef.current = camera;
      rendererRef.current = renderer;
      interactiveRef.current = interactive;
      lastFrameRef.current = Date.now();

      const animate = () => {
        const now = Date.now();
        const deltaMs = Math.min(50, now - lastFrameRef.current);
        controllerRef.current.update(deltaMs);
        lastFrameRef.current = now;
        const cameraState = controllerRef.current.getSnapshot();
        const playerState = playerRef.current;
        const frame = (playerState.playing ? getAnalysisFrameAtTime(playerState.current?.analysisTimeline, playerState.currentTime) : null) ?? { rms: 0, low: 0, mid: 0, high: 0, transient: 0 };
        const timerProgress = playerState.sleepTimerRemainingMs !== null && playerState.sleepTimerFadeDurationMs > 0
          ? Math.max(0, Math.min(1, 1 - playerState.sleepTimerRemainingMs / playerState.sleepTimerFadeDurationMs)) : 0;
        for (const [objectId, mesh] of glassMeshes) {
          const lightEngine = lightEnginesRef.current.get(objectId);
          if (!lightEngine) continue;
          const lightState = lightEngine.process(frame, timerProgress, deltaMs);
          const material = mesh.material as THREE.MeshPhysicalMaterial;
          material.color.set(lightState.color);
          material.emissive.set(lightState.color);
          material.emissiveIntensity = lightState.intensity * 0.24;
          material.opacity = 0.62 + lightState.intensity * 0.2;
          fillLight.color.set(lightState.color);
          fillLight.intensity = 0.12 + lightState.intensity * 0.55;
          const paneLight = glassLights.get(objectId);
          if (paneLight) {
            paneLight.color.set(lightState.color);
            paneLight.intensity = 0.08 + lightState.intensity * 0.75;
          }
          if (waterMesh) {
            const waterMaterial = waterMesh.material as THREE.MeshPhysicalMaterial;
            waterMaterial.emissive.set(lightState.color);
            waterMaterial.emissiveIntensity = lightState.intensity * 0.07;
          }
        }
        camera.position.set(cameraState.pose.position.x, cameraState.pose.position.y, cameraState.pose.position.z);
        camera.lookAt(cameraState.pose.target.x, cameraState.pose.target.y, cameraState.pose.target.z);
        if (cameraState.mode === "FIRST_PERSON" || cameraState.mode === "SLEEP_POV" || cameraState.mode === "MEMORY_POV") {
          camera.rotateY(cameraState.sensorYaw);
          camera.rotateX(cameraState.sensorPitch);
        }
        renderer.render(scene, camera);
        gl.endFrameEXP();
        if (pendingFeatureRef.current && !cameraState.isTransitioning) {
          const feature = pendingFeatureRef.current;
          pendingFeatureRef.current = null;
          callbackRef.current?.(feature);
        }
        frameRef.current = requestAnimationFrame(animate);
      };
      animateRef.current = animate;
      if (AppState.currentState === "active") frameRef.current = requestAnimationFrame(animate);
      setReady(true);
    } catch (error) {
      setRenderError(error instanceof Error ? error.message : "The 3D scene could not be initialized.");
    }
  }, []);

  const togglePov = useCallback(() => {
    if (isPov) {
      controllerRef.current.transitionTo("HOUSE_OVERVIEW", undefined, 700);
      setIsPov(false);
      return;
    }
    const sample = rotation.sensor.value;
    controllerRef.current.calibrate({ yaw: sample.yaw, pitch: sample.pitch, roll: sample.roll });
    controllerRef.current.transitionTo("FIRST_PERSON", undefined, 700);
    setIsPov(true);
  }, [isPov, rotation.sensor]);

  const handleTouchStart = useCallback((event: { nativeEvent: { locationX: number; locationY: number } }) => {
    touchPositionRef.current = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
  }, []);
  const handleTouchMove = useCallback((event: { nativeEvent: { locationX: number; locationY: number } }) => {
    if (!isPov || rotation.isAvailable || !touchPositionRef.current) return;
    const next = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
    const previous = touchPositionRef.current;
    controllerRef.current.applyTouchDelta((next.x - previous.x) * 0.006, -(next.y - previous.y) * 0.006);
    touchPositionRef.current = next;
  }, [isPov, rotation.isAvailable]);

  const handleTouchEnd = useCallback((event: { nativeEvent: { locationX: number; locationY: number; pageX: number; pageY: number } }) => {
    const camera = cameraRef.current;
    const scene = sceneRef.current;
    if (!camera || !scene) return;
    const target = event.nativeEvent;
    const width = Math.max(1, sizeRef.current.width);
    const heightPx = Math.max(1, sizeRef.current.height);
    const pointer = new THREE.Vector2((target.locationX / width) * 2 - 1, -(target.locationY / heightPx) * 2 + 1);
    raycasterRef.current.setFromCamera(pointer, camera);
    const intersection = raycasterRef.current.intersectObjects(interactiveRef.current, false)[0];
    const hit = intersection?.object;
    const feature = hit?.userData.feature as HouseFeature | undefined;
    if (!hit || !feature || !intersection) return;
    const point = intersection.point;
    const mode = feature === "sleep" ? "SLEEP_POV" : feature === "living-memory" || feature === "memories-album" ? "MEMORY_POV" : "OBJECT_FOCUS";
    setIsPov(mode !== "OBJECT_FOCUS");
    controllerRef.current.transitionTo(mode, {
      position: { x: point.x + 1.3, y: point.y + (mode === "OBJECT_FOCUS" ? 1.8 : 0.8), z: point.z + 1.7 },
      target: { x: point.x, y: point.y, z: point.z },
    }, 520);
    pendingFeatureRef.current = feature;
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      } else if (frameRef.current === null && animateRef.current) {
        lastFrameRef.current = Date.now();
        frameRef.current = requestAnimationFrame(animateRef.current);
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    animateRef.current = null;
    sceneRef.current?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material.dispose();
      }
    });
    rendererRef.current?.dispose();
    rendererRef.current = null;
    sceneRef.current = null;
    cameraRef.current = null;
  }, []);

  return (
    <View style={[sceneStyles.frame, { height }]}>
      <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} />
      {!ready && !renderError && <View pointerEvents="none" style={sceneStyles.loading}><Text style={sceneStyles.loadingText}>Opening the courtyard…</Text></View>}
      {renderError && <View pointerEvents="none" style={sceneStyles.error}><Text style={sceneStyles.errorText}>3D scene unavailable: {renderError}</Text></View>}
      <View pointerEvents="box-none" style={sceneStyles.controls}>
        <Pressable onPress={togglePov} style={sceneStyles.povButton}><Text style={sceneStyles.povText}>{isPov ? "Exit POV" : "Enter POV"}</Text></Pressable>
        {isPov && <Pressable onPress={() => {
          const sample = rotation.sensor.value;
          controllerRef.current.calibrate({ yaw: sample.yaw, pitch: sample.pitch, roll: sample.roll });
        }} style={sceneStyles.povButton}><Text style={sceneStyles.povText}>Recenter</Text></Pressable>}
      </View>
      <View pointerEvents="none" style={sceneStyles.caption}><Text style={sceneStyles.captionText}>NAVAYI · COURTYARD</Text></View>
    </View>
  );
}

const sceneStyles = StyleSheet.create({
  frame: { width: "100%", overflow: "hidden", borderRadius: 26, backgroundColor: COLORS.ink, borderWidth: 1, borderColor: COLORS.border },
  loading: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.ink },
  loadingText: { color: COLORS.muted, fontSize: 12 },
  error: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", padding: 18 },
  errorText: { color: COLORS.danger, fontSize: 12, textAlign: "center" },
  controls: { position: "absolute", top: 12, right: 12, flexDirection: "row", gap: 7 },
  povButton: { backgroundColor: "#040D1CDD", borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, paddingHorizontal: 11, paddingVertical: 8 },
  povText: { color: COLORS.text, fontSize: 10, fontWeight: "800" },
  caption: { position: "absolute", bottom: 12, left: 14, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: "#040D1CCC" },
  captionText: { color: COLORS.gold, fontSize: 9, fontWeight: "800", letterSpacing: 1.2 },
});
