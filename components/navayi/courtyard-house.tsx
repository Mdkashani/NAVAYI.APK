import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS, type Accent, type IconName } from "@/constants/navayi";
import { createCameraTransition } from "./camera-transition";
import { accentColor, alpha, MOTION, RADII, type CameraMode } from "./tokens";

/**
 * Single-storey traditional Iranian courtyard house (cutaway plan view).
 * Each object maps to one feature. `camera` decides whether the destination
 * opens in the normal (third-person) view or in POV, per the camera rules.
 */
export type HouseObject = {
  key: string;
  label: string;
  hint: string;
  icon: IconName;
  accent: Accent;
  route?: Href;
  camera: CameraMode;
};

export const HOUSE_OBJECTS: HouseObject[] = [
  { key: "window", label: "Stained window", hint: "Living Light", icon: "color-filter-outline", accent: "lavender", camera: "normal" },
  { key: "garden", label: "Garden door", hint: "Soundscapes", icon: "leaf-outline", accent: "teal", route: "/explore", camera: "pov" },
  { key: "memory", label: "Memory wall", hint: "Living Memory", icon: "images-outline", accent: "warm", route: "/memory", camera: "pov" },
  { key: "library", label: "Bookshelf", hint: "Library", icon: "library-outline", accent: "blue", route: "/library", camera: "normal" },
  { key: "frames", label: "Photo frames", hint: "Narrators", icon: "person-circle-outline", accent: "gold", route: "/create", camera: "normal" },
  { key: "bed", label: "Bed", hint: "Sleep", icon: "bed-outline", accent: "lavender", route: "/sleep", camera: "pov" },
  { key: "gramophone", label: "Gramophone", hint: "Live Conversation", icon: "mic-outline", accent: "warm", route: "/voice", camera: "pov" },
  { key: "desk", label: "Desk", hint: "Create", icon: "create-outline", accent: "blue", route: "/create", camera: "normal" },
  { key: "chest", label: "Chest", hint: "VIP", icon: "diamond-outline", accent: "gold", route: "/vip", camera: "normal" },
];

const byKey = (key: string) => HOUSE_OBJECTS.find((o) => o.key === key) as HouseObject;

const LIGHTS: Accent[] = ["lavender", "blue", "teal", "gold"];

function ObjectTile({ object, onPress, glow }: { object: HouseObject; onPress: (o: HouseObject) => void; glow?: Accent }) {
  const tint = accentColor(glow ?? object.accent);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${object.label}, ${object.hint}`}
      onPress={() => onPress(object)}
      style={({ pressed }) => [styles.tile, { borderColor: alpha(object.accent, "55") }, pressed && { opacity: 0.75 }]}
    >
      <View style={[styles.tileIcon, { backgroundColor: `${tint}22` }]}>
        <Ionicons name={object.icon} size={19} color={tint} />
      </View>
      <Text style={styles.tileLabel} numberOfLines={1}>{object.label}</Text>
      <Text style={styles.tileHint} numberOfLines={1}>{object.hint}</Text>
    </Pressable>
  );
}

export function CourtyardHouse() {
  const router = useRouter();
  const [camera, setCamera] = useState<CameraMode>("normal");
  const [light, setLight] = useState<Accent>("lavender");
  const [veil] = useState(() => new Animated.Value(0));
  const [transition] = useState(() =>
    createCameraTransition({
      durationMs: MOTION.camera,
      onStart: () => {
        setCamera("pov");
        Animated.timing(veil, { toValue: 1, duration: MOTION.camera / 2, useNativeDriver: true }).start();
      },
      onFinish: () => {
        veil.setValue(0);
        setCamera("normal");
      },
      onCancel: () => veil.stopAnimation(),
    }),
  );

  // Cancel any pending navigation if the screen unmounts mid-transition.
  useEffect(() => () => transition.cancel(), [transition]);

  const open = (object: HouseObject) => {
    if (object.key === "window") {
      // PROTOTYPE: local colour cycle only. NOT audio-reactive Living Light.
      setLight((current) => LIGHTS[(LIGHTS.indexOf(current) + 1) % LIGHTS.length]);
      return;
    }
    if (!object.route) return;
    const route = object.route;
    if (object.camera === "normal") {
      router.push(route);
      return;
    }
    // PROTOTYPE transition: dark veil only; the real camera move is not built.
    transition.start(() => router.push(route));
  };

  return (
    <View style={styles.house} accessibilityLabel="Navayi house, courtyard view">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>THE HOUSE</Text>
        <View style={styles.modePill} accessibilityLabel={camera === "pov" ? "Camera: point of view" : "Camera: normal view"}>
          <Ionicons name={camera === "pov" ? "eye-outline" : "home-outline"} size={12} color={COLORS.primary} />
          <Text style={styles.modeText}>{camera === "pov" ? "POV" : "Normal view"}</Text>
        </View>
      </View>

      <View style={styles.row}>
        <ObjectTile object={byKey("window")} onPress={open} glow={light} />
        <ObjectTile object={byKey("garden")} onPress={open} />
        <ObjectTile object={byKey("memory")} onPress={open} />
      </View>

      <View style={styles.courtyard}>
        <View style={styles.sideCol}>
          <ObjectTile object={byKey("library")} onPress={open} />
          <ObjectTile object={byKey("frames")} onPress={open} />
        </View>
        <View style={[styles.pool, { borderColor: alpha(light, "88"), backgroundColor: alpha(light, "1A") }]} accessibilityLabel={`Pool, light ${light}`}>
          <View style={[styles.ripple, { borderColor: alpha(light, "55") }]} />
          <View style={[styles.rippleInner, { borderColor: alpha(light, "88") }]} />
          <Text style={styles.poolText}>Hoz</Text>
        </View>
        <View style={styles.sideCol}>
          <ObjectTile object={byKey("desk")} onPress={open} />
          <ObjectTile object={byKey("chest")} onPress={open} />
        </View>
      </View>

      <View style={styles.row}>
        <ObjectTile object={byKey("bed")} onPress={open} />
        <ObjectTile object={byKey("gramophone")} onPress={open} />
      </View>

      <Animated.View pointerEvents="none" style={[styles.veil, { opacity: veil }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  house: { borderRadius: RADII.xl, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 14, overflow: "hidden" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  eyebrow: { color: COLORS.gold, fontSize: 11, fontWeight: "700", letterSpacing: 1.6 },
  modePill: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: RADII.pill, borderWidth: 1, borderColor: alpha("teal", "55"), paddingHorizontal: 9, paddingVertical: 4 },
  modeText: { color: COLORS.text, fontSize: 11, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8, marginVertical: 4 },
  courtyard: { flexDirection: "row", gap: 8, marginVertical: 4, alignItems: "stretch" },
  sideCol: { flex: 1, gap: 8 },
  tile: { flex: 1, minHeight: 84, borderRadius: RADII.md, borderWidth: 1, backgroundColor: COLORS.surfaceMuted, padding: 9, justifyContent: "space-between" },
  tileIcon: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  tileLabel: { color: COLORS.text, fontSize: 12, fontWeight: "700" },
  tileHint: { color: COLORS.muted, fontSize: 10, marginTop: 1 },
  pool: { flex: 1.15, borderRadius: RADII.xl, borderWidth: 1.5, alignItems: "center", justifyContent: "center", minHeight: 176 },
  ripple: { position: "absolute", width: 86, height: 86, borderRadius: 43, borderWidth: 1 },
  rippleInner: { position: "absolute", width: 48, height: 48, borderRadius: 24, borderWidth: 1 },
  poolText: { color: COLORS.muted, fontSize: 11, fontWeight: "600" },
  veil: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.ink },
});
