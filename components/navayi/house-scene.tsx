import { Ionicons } from "@expo/vector-icons";
import { LinearGradient, Path, Circle, Defs, G, Polygon, Rect, Stop, Svg } from "react-native-svg";
import { useMemo, useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";

export type HouseCameraMode = "overview" | "pov";
export type HouseHotspot = "courtyard" | "window" | "garden" | "gramophone" | "bed" | "chest" | "library";

export type HouseSceneProps = {
  onHotspot?: (hotspot: HouseHotspot) => void;
};

const HOTSPOTS: { id: HouseHotspot; label: string; icon: keyof typeof Ionicons.glyphMap; left: string; top: string }[] = [
  { id: "courtyard", label: "حیاط و حوض", icon: "water-outline", left: "48%", top: "61%" },
  { id: "window", label: "پنجره‌های رنگی", icon: "color-filter-outline", left: "71%", top: "34%" },
  { id: "garden", label: "باغ و جوی آب", icon: "leaf-outline", left: "8%", top: "67%" },
  { id: "gramophone", label: "گرامافون و گفت‌وگو", icon: "radio-outline", left: "23%", top: "45%" },
  { id: "bed", label: "اتاق خواب و خواب", icon: "moon-outline", left: "67%", top: "49%" },
  { id: "chest", label: "صندوقچهٔ اشتراک", icon: "briefcase-outline", left: "78%", top: "68%" },
  { id: "library", label: "کتابخانه و راوی‌ها", icon: "library-outline", left: "37%", top: "38%" },
];

export function HouseScene({ onHotspot }: HouseSceneProps) {
  const [cameraMode, setCameraMode] = useState<HouseCameraMode>("overview");
  const [rain, setRain] = useState(false);
  const [rainIntensity, setRainIntensity] = useState(0.55);
  const [selectedHotspot, setSelectedHotspot] = useState<HouseHotspot | null>(null);
  const [pan, setPan] = useState(0);
  const [panStart, setPanStart] = useState(0);

  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => setPanStart(pan),
    onPanResponderMove: (_, gesture) => setPan(Math.max(-18, Math.min(18, panStart + gesture.dx / 8))),
    onPanResponderRelease: () => undefined,
  }), [pan, panStart]);

  const selectHotspot = (hotspot: HouseHotspot) => {
    setSelectedHotspot(hotspot);
    onHotspot?.(hotspot);
  };

  return (
    <View style={sceneStyles.card}>
      <View style={sceneStyles.header}>
        <View style={{ flex: 1 }}>
          <Text style={sceneStyles.eyebrow}>NAVAYI HOUSE · 2.5D EXPERIENCE</Text>
          <Text style={sceneStyles.title}>خانهٔ آرامِ تو</Text>
          <Text style={sceneStyles.subtitle}>یک نمای تعاملی از حیاط، نور و صدا؛ آماده برای لمس و کشیدن.</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={cameraMode === "overview" ? "ورود به نمای دید اول شخص" : "بازگشت به نمای کلی خانه"}
          onPress={() => setCameraMode((value) => value === "overview" ? "pov" : "overview")}
          style={sceneStyles.modeButton}
        >
          <Ionicons name={cameraMode === "overview" ? "scan-outline" : "contract-outline"} size={17} color={COLORS.teal} />
          <Text style={sceneStyles.modeButtonText}>{cameraMode === "overview" ? "POV" : "خانه"}</Text>
        </Pressable>
      </View>

      <View style={sceneStyles.canvas} {...responder.panHandlers}>
        <Svg viewBox="0 0 360 280" width="100%" height="100%">
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#071326" />
              <Stop offset="1" stopColor="#153C62" />
            </LinearGradient>
            <LinearGradient id="water" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#42C6C3" stopOpacity="0.9" />
              <Stop offset="0.45" stopColor="#C98286" stopOpacity="0.65" />
              <Stop offset="1" stopColor="#D6B36A" stopOpacity="0.75" />
            </LinearGradient>
            <LinearGradient id="house" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#102A4D" />
              <Stop offset="1" stopColor="#071326" />
            </LinearGradient>
          </Defs>
          <Rect width="360" height="280" fill="url(#sky)" />
          <G transform={`translate(${pan} 0)`}>
            <Path d="M0 205 Q60 174 120 205 T240 197 T360 202 V280 H0Z" fill="#0B3A42" opacity="0.9" />
            <Path d="M0 218 C78 198 105 240 174 217 S286 193 360 222" fill="none" stroke="#42C6C3" strokeOpacity="0.55" strokeWidth="8" />
            <Path d="M0 224 C82 204 112 245 176 223 S286 201 360 229" fill="none" stroke="#D6B36A" strokeOpacity="0.3" strokeWidth="2" />
            <Circle cx="287" cy="45" r="24" fill="#EFE5D2" opacity="0.16" />
            <Circle cx="287" cy="45" r="13" fill="#F8F5EE" opacity="0.68" />
            <Path d="M18 192 C23 160 36 150 43 185 M39 193 C49 158 64 154 71 187" stroke="#42C6C3" strokeWidth="5" fill="none" />
            <Path d="M292 188 C302 151 321 148 332 188 M315 190 C329 162 343 161 355 190" stroke="#42C6C3" strokeWidth="5" fill="none" />

            <Polygon points="71,57 237,39 310,72 144,93" fill="#D6B36A" opacity="0.72" />
            <Polygon points="71,57 144,93 144,205 71,171" fill="#153C62" />
            <Polygon points="144,93 310,72 310,188 144,205" fill="url(#house)" />
            <Polygon points="91,72 144,96 144,187 91,166" fill="#102A4D" />
            <Polygon points="144,108 286,91 286,170 144,188" fill="#0C1F39" stroke="#42C6C3" strokeOpacity="0.35" />

            <Path d="M144 101 L144 190 M144 101 L286 84" stroke="#EFE5D2" strokeOpacity="0.45" strokeWidth="2" />
            <Rect x="105" y="104" width="23" height="32" rx="2" fill="#C98286" opacity="0.75" />
            <Rect x="108" y="107" width="8" height="26" fill="#78B8C2" opacity="0.85" />
            <Rect x="118" y="107" width="8" height="26" fill="#E3A6A0" opacity="0.85" />
            <Rect x="176" y="105" width="29" height="34" rx="2" fill="#C98286" opacity="0.76" />
            <Rect x="180" y="108" width="9" height="27" fill="#78B8C2" opacity="0.8" />
            <Rect x="192" y="108" width="9" height="27" fill="#D6B36A" opacity="0.82" />
            <Rect x="226" y="99" width="29" height="34" rx="2" fill="#C98286" opacity="0.76" />
            <Rect x="230" y="102" width="9" height="27" fill="#78B8C2" opacity="0.8" />
            <Rect x="242" y="102" width="9" height="27" fill="#E3A6A0" opacity="0.82" />

            <Path d="M114 162 Q185 139 263 157 Q192 181 114 162Z" fill="url(#water)" opacity="0.86" />
            <Path d="M125 162 Q188 151 251 160" fill="none" stroke="#F8F5EE" strokeOpacity="0.6" strokeWidth="1.5" />
            <Path d="M144 204 Q190 185 264 196" fill="none" stroke="#D6B36A" strokeOpacity="0.6" strokeWidth="3" />
            <Path d="M154 201 L154 174 M185 198 L185 170 M219 196 L219 170" stroke="#D6B36A" strokeOpacity="0.35" strokeWidth="2" />
            <Circle cx="195" cy="143" r="5" fill="#F8F5EE" opacity="0.75" />
            <Path d="M195 139 C194 131 202 130 203 138" fill="none" stroke="#42C6C3" strokeWidth="2" />
          </G>
          {rain && Array.from({ length: 18 }).map((_, index) => {
            const x = 10 + ((index * 47) % 340);
            const y = 25 + ((index * 29) % 125);
            return <Path key={index} d={`M${x} ${y} l-5 ${18 + rainIntensity * 10}`} stroke="#78B8C2" strokeOpacity={0.22 + rainIntensity * 0.5} strokeWidth="2" />;
          })}
        </Svg>

        {HOTSPOTS.map((hotspot) => (
          <Pressable
            key={hotspot.id}
            accessibilityRole="button"
            accessibilityLabel={hotspot.label}
            onPress={() => selectHotspot(hotspot.id)}
            style={[sceneStyles.hotspot, { left: hotspot.left as `${number}%`, top: hotspot.top as `${number}%` }, selectedHotspot === hotspot.id && sceneStyles.hotspotSelected]}
          >
            <Ionicons name={hotspot.icon} size={14} color={selectedHotspot === hotspot.id ? COLORS.ink : COLORS.text} />
          </Pressable>
        ))}
      </View>

      <View style={sceneStyles.controls}>
        <Pressable accessibilityRole="button" accessibilityLabel="روشن یا خاموش کردن باران" onPress={() => setRain((value) => !value)} style={[sceneStyles.control, rain && sceneStyles.controlActive]}>
          <Ionicons name="rainy-outline" size={16} color={rain ? COLORS.ink : COLORS.teal} />
          <Text style={[sceneStyles.controlText, rain && { color: COLORS.ink }]}>باران</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="تغییر شدت باران" onPress={() => setRainIntensity((value) => value >= 0.9 ? 0.25 : value + 0.25)} style={sceneStyles.control}>
          <Ionicons name="options-outline" size={16} color={COLORS.teal} />
          <Text style={sceneStyles.controlText}>شدت {Math.round(rainIntensity * 100)}٪</Text>
        </Pressable>
        <Text style={sceneStyles.hint}>برای حرکت، صحنه را بکش</Text>
      </View>
      {selectedHotspot && <Text style={sceneStyles.selection}>انتخاب‌شده: {HOTSPOTS.find((item) => item.id === selectedHotspot)?.label}</Text>}
    </View>
  );
}

const sceneStyles = StyleSheet.create({
  card: { borderRadius: 28, borderWidth: 1, borderColor: `${COLORS.teal}35`, backgroundColor: "#071326", padding: 16, marginTop: 24, overflow: "hidden" },
  header: { flexDirection: "row", alignItems: "flex-start", marginBottom: 12 },
  eyebrow: { color: COLORS.teal, fontSize: 9, letterSpacing: 1.3, fontWeight: "800" },
  title: { color: COLORS.text, fontSize: 23, fontWeight: "800", marginTop: 5 },
  subtitle: { color: COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 5, maxWidth: 255 },
  modeButton: { borderWidth: 1, borderColor: `${COLORS.teal}55`, borderRadius: 14, paddingHorizontal: 9, paddingVertical: 8, alignItems: "center", gap: 2 },
  modeButtonText: { color: COLORS.teal, fontSize: 10, fontWeight: "800" },
  canvas: { height: 258, borderRadius: 20, overflow: "hidden", backgroundColor: "#071326", position: "relative" },
  hotspot: { position: "absolute", width: 31, height: 31, marginLeft: -15, marginTop: -15, borderRadius: 16, borderWidth: 1, borderColor: `${COLORS.text}88`, backgroundColor: `${COLORS.ink}B8`, alignItems: "center", justifyContent: "center" },
  hotspotSelected: { backgroundColor: COLORS.gold, borderColor: COLORS.text, transform: [{ scale: 1.12 }] },
  controls: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 12 },
  control: { minHeight: 31, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", gap: 5 },
  controlActive: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  controlText: { color: COLORS.text, fontSize: 10, fontWeight: "700" },
  hint: { flex: 1, color: COLORS.dim, fontSize: 9, textAlign: "right" },
  selection: { color: COLORS.gold, fontSize: 10, marginTop: 8, textAlign: "right" },
});
