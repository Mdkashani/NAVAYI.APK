import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { addHistory, toggleSaved } from "@/constants/navayi-state";
import { setPlaying as setStorePlaying, startPlayback, usePlayerState } from "@/lib/player-store";
import { AmbientBackdrop, BackHeader, IconButton, LivingLight, NavayiScreen, Pill, PrimaryButton, Waveform, styles } from "@/components/navayi/ui";

export default function PlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ title?: string }>();
  const { playing } = usePlayerState();
  const setPlaying = (update: (value: boolean) => boolean) => setStorePlaying(update(playing));
  const [mode, setMode] = useState("Immersive");
  const [ambientOn, setAmbientOn] = useState(true);
  const [volume, setVolume] = useState(0.68);
  const [repeatOn, setRepeatOn] = useState(false);
  const [saved, setSaved] = useState(false);
  const [queueIndex, setQueueIndex] = useState(0);
  const title = params.title ?? "Moonlit Harbor";
  const queue = [title, "River, 3 AM", "A Soft Place to Land"];
  const displayTitle = queue[queueIndex];

  useEffect(() => {
    addHistory(displayTitle);
    startPlayback({ title: displayTitle, subtitle: "Warm voice · Moonlit Harbor" });
  }, [displayTitle]);

  return (
    <NavayiScreen>
      <BackHeader title="Now listening" subtitle="Your sound, in motion" right={<IconButton icon="ellipsis-horizontal" label="More options" />} />
      <AmbientBackdrop accent="lavender" secondary="blue" style={playerStyles.stage} intensity={1.35}>
        <View style={playerStyles.stageTop}><Pill accent="lavender" icon="moon-outline">SLEEP STORY</Pill><Text style={styles.tiny}>08:24 / 21:00</Text></View>
        <View style={playerStyles.artwork}><LivingLight accent="lavender" progress={0.39} /><View style={playerStyles.starOne} /><View style={playerStyles.starTwo} /><View style={playerStyles.cloudLine} /></View>
        <Text style={playerStyles.title}>{displayTitle}</Text>
        <Text style={playerStyles.subtitle}>Warm female narrator  ·  Moonlit Harbor</Text>
        <Waveform active={10} color={COLORS.lavender} />
        <View style={styles.between}><Text style={styles.tiny}>08:24</Text><Text style={styles.tiny}>21:00</Text></View>
      </AmbientBackdrop>

      <View style={playerStyles.controlRow}><IconButton icon="repeat" tint={repeatOn ? COLORS.lavender : COLORS.text} label="Repeat" onPress={() => setRepeatOn((value) => !value)} /><IconButton icon="play-skip-back" label="Previous" onPress={() => setQueueIndex((value) => (value + queue.length - 1) % queue.length)} /><Pressable onPress={() => setPlaying((value) => !value)} style={({ pressed }) => [playerStyles.playButton, pressed && { transform: [{ scale: 0.95 }], opacity: 0.82 }]}><Ionicons name={playing ? "pause" : "play"} size={28} color={COLORS.ink} /></Pressable><IconButton icon="play-skip-forward" label="Next" onPress={() => setQueueIndex((value) => (value + 1) % queue.length)} /><IconButton icon={saved ? "heart" : "heart-outline"} tint={saved ? COLORS.warm : COLORS.text} label="Save" onPress={() => { toggleSaved(displayTitle); setSaved((value) => !value); }} /></View>

      <View style={playerStyles.controlPanel}>
        <View style={styles.between}><View style={styles.row}><Ionicons name="volume-medium-outline" size={18} color={COLORS.muted} /><Text style={playerStyles.panelLabel}>Volume</Text></View><Text style={styles.tiny}>{Math.round(volume * 100)}%</Text></View>
        <Pressable onPress={() => setVolume((value) => value > 0.8 ? 0.2 : value + 0.2)} style={playerStyles.slider}><View style={[playerStyles.sliderFill, { width: `${volume * 100}%` }]} /><View style={[playerStyles.sliderKnob, { left: `${volume * 100 - 2}%` }]} /></Pressable>
        <View style={[styles.between, { marginTop: 17 }]}><View style={styles.row}><Ionicons name="water-outline" size={18} color={COLORS.teal} /><Text style={playerStyles.panelLabel}>Ambient layer</Text></View><Pressable onPress={() => setAmbientOn((value) => !value)} style={[playerStyles.smallToggle, ambientOn && playerStyles.smallToggleOn]}><Text style={[playerStyles.smallToggleText, ambientOn && { color: COLORS.ink }]}>{ambientOn ? "ON" : "OFF"}</Text></Pressable></View>
        <View style={styles.row}><Text style={styles.tiny}>Rain  ·  Ocean  ·  Soft room tone</Text></View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 26, marginBottom: 12 }]}>Player atmosphere</Text>
      <View style={playerStyles.modes}>{["Focus", "Immersive", "Night"].map((item) => <Pressable key={item} onPress={() => setMode(item)} style={[playerStyles.mode, mode === item && playerStyles.modeActive]}><Text style={[playerStyles.modeText, mode === item && { color: COLORS.lavender }]}>{item}</Text></Pressable>)}</View>
      <Text style={[styles.body, { marginTop: 12 }]}>In Night mode, NAVAYI gradually lowers contrast and lets the final light fade with the story.</Text>
      <View style={{ marginTop: 19 }}><PrimaryButton title="Set sleep timer · 30 min" icon="timer-outline" onPress={() => router.push("/sleep")} accent="blue" /></View>
    </NavayiScreen>
  );
}

const playerStyles = StyleSheet.create({
  stage: { borderRadius: 29, borderWidth: 1, borderColor: `${COLORS.lavender}5A`, backgroundColor: COLORS.surface, padding: 19, minHeight: 405 },
  stageTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  artwork: { minHeight: 198, alignItems: "center", justifyContent: "center", position: "relative" },
  starOne: { position: "absolute", top: 36, right: 54, width: 5, height: 5, borderRadius: 5, backgroundColor: COLORS.gold },
  starTwo: { position: "absolute", top: 81, left: 47, width: 3, height: 3, borderRadius: 3, backgroundColor: COLORS.teal },
  cloudLine: { position: "absolute", bottom: 25, width: 120, height: 25, borderTopWidth: 1, borderColor: `${COLORS.lavender}45`, borderRadius: 50 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: "800", textAlign: "center", marginTop: 3 },
  subtitle: { color: COLORS.muted, fontSize: 12, textAlign: "center", marginTop: 6 },
  controlRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 21 },
  playButton: { width: 68, height: 68, borderRadius: 34, backgroundColor: COLORS.lavender, alignItems: "center", justifyContent: "center", shadowColor: COLORS.lavender, shadowOpacity: 0.45, shadowRadius: 16, elevation: 7 },
  controlPanel: { borderRadius: 22, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 16, marginTop: 21 },
  panelLabel: { color: COLORS.text, fontSize: 13, fontWeight: "700", marginLeft: 9 },
  slider: { height: 22, justifyContent: "center", marginTop: 3 },
  sliderFill: { height: 5, borderRadius: 4, backgroundColor: COLORS.lavender },
  sliderKnob: { position: "absolute", width: 13, height: 13, borderRadius: 7, backgroundColor: COLORS.lavender, top: 4 },
  smallToggle: { minWidth: 42, height: 25, borderRadius: 13, backgroundColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  smallToggleOn: { backgroundColor: COLORS.teal },
  smallToggleText: { color: COLORS.muted, fontSize: 10, fontWeight: "800" },
  modes: { flexDirection: "row", borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, padding: 4 },
  mode: { flex: 1, minHeight: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  modeActive: { backgroundColor: `${COLORS.lavender}18` },
  modeText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
});
