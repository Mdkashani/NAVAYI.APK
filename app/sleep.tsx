import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { AmbientBackdrop, BackHeader, IconButton, InfoBanner, LivingLight, NavayiScreen, Pill, PrimaryButton, styles } from "@/components/navayi/ui";

const TIMERS = ["15 min", "30 min", "45 min", "End of story"];
const AMBIENTS = [{ label: "Rain", icon: "rainy-outline" as const, accent: "blue" as const }, { label: "Ocean", icon: "water-outline" as const, accent: "teal" as const }, { label: "Forest", icon: "leaf-outline" as const, accent: "teal" as const }];

export default function SleepScreen() {
  const router = useRouter();
  const [timer, setTimer] = useState("30 min");
  const [ambient, setAmbient] = useState("Rain");
  const [darken, setDarken] = useState(true);
  const [fadeOut, setFadeOut] = useState(true);
  return (
    <NavayiScreen>
      <BackHeader title="Sleep & relaxation" subtitle="A softer ending to the day" right={<IconButton icon="bookmark-outline" label="Save experience" />} />
      <AmbientBackdrop accent="lavender" secondary="teal" style={sleepStyles.hero} intensity={1.25}>
        <View style={sleepStyles.heroTop}><Pill accent="lavender">TONIGHT’S PICK</Pill><Text style={styles.tiny}>6–10 min story</Text></View>
        <View style={sleepStyles.heroArt}><LivingLight accent="lavender" progress={0.12} /><View style={sleepStyles.moon} /><View style={sleepStyles.horizon} /></View>
        <Text style={sleepStyles.heroTitle}>Moonlit Harbor</Text><Text style={styles.body}>A warm story for a mind that has done enough today.</Text>
        <View style={[styles.row, { marginTop: 14 }]}><Text style={styles.tiny}>Mira · Warm female narrator</Text><View style={sleepStyles.rating}><Ionicons name="heart" size={12} color={COLORS.warm} /><Text style={sleepStyles.ratingText}>Loved by listeners</Text></View></View>
      </AmbientBackdrop>

      <Text style={[styles.sectionTitle, { marginTop: 25 }]}>Shape your quiet</Text>
      <Text style={[styles.body, { marginTop: 5 }]}>Small choices. No complicated setup.</Text>
      <View style={sleepStyles.settingCard}><View style={styles.between}><View style={styles.row}><View style={[sleepStyles.settingIcon, { backgroundColor: `${COLORS.teal}18` }]}><Ionicons name="water-outline" size={19} color={COLORS.teal} /></View><View style={{ marginLeft: 12 }}><Text style={sleepStyles.settingTitle}>Ambient sound</Text><Text style={styles.tiny}>Under the narrator</Text></View></View><Text style={[styles.tiny, { color: COLORS.teal }]}>{ambient}</Text></View><View style={sleepStyles.chips}>{AMBIENTS.map((item) => <Pressable key={item.label} onPress={() => setAmbient(item.label)} style={[sleepStyles.chip, ambient === item.label && { borderColor: COLORS[item.accent], backgroundColor: `${COLORS[item.accent]}16` }]}><Ionicons name={item.icon} size={15} color={ambient === item.label ? COLORS[item.accent] : COLORS.muted} /><Text style={[sleepStyles.chipText, ambient === item.label && { color: COLORS.text }]}>{item.label}</Text></Pressable>)}</View></View>
      <View style={sleepStyles.settingCard}><View style={styles.between}><View style={styles.row}><View style={[sleepStyles.settingIcon, { backgroundColor: `${COLORS.lavender}18` }]}><Ionicons name="timer-outline" size={19} color={COLORS.lavender} /></View><View style={{ marginLeft: 12 }}><Text style={sleepStyles.settingTitle}>Sleep timer</Text><Text style={styles.tiny}>Fade out gently at the end</Text></View></View><Text style={[styles.tiny, { color: COLORS.lavender }]}>{timer}</Text></View><View style={sleepStyles.timerRow}>{TIMERS.map((item) => <Pressable key={item} onPress={() => setTimer(item)} style={[sleepStyles.timerChip, timer === item && sleepStyles.timerActive]}><Text style={[sleepStyles.timerText, timer === item && { color: COLORS.ink }]}>{item}</Text></Pressable>)}</View></View>
      <Pressable onPress={() => setDarken((value) => !value)} style={sleepStyles.darkenRow}><View style={[sleepStyles.check, darken && sleepStyles.checkActive]}>{darken && <Ionicons name="checkmark" size={14} color={COLORS.ink} />}</View><View style={{ flex: 1, marginLeft: 11 }}><Text style={sleepStyles.settingTitle}>Darken screen as I drift off</Text><Text style={styles.tiny}>The light gets quieter with you.</Text></View></Pressable>
      <Pressable onPress={() => setFadeOut((value) => !value)} style={sleepStyles.darkenRow}><View style={[sleepStyles.check, fadeOut && sleepStyles.checkActive]}>{fadeOut && <Ionicons name="checkmark" size={14} color={COLORS.ink} />}</View><View style={{ flex: 1, marginLeft: 11 }}><Text style={sleepStyles.settingTitle}>Fade sound out gently</Text><Text style={styles.tiny}>No hard stop when the timer ends.</Text></View></Pressable>
      <InfoBanner icon="shield-checkmark-outline" title="Designed for a gentle exit." body="When your story ends, NAVAYI lowers the light and sound instead of stopping abruptly." accent="teal" />
      <View style={{ marginTop: 20 }}><PrimaryButton title="Start my sleep space" icon="play" onPress={() => router.push("/player")} /></View>
    </NavayiScreen>
  );
}

const sleepStyles = StyleSheet.create({
  hero: { minHeight: 330, borderRadius: 29, borderWidth: 1, borderColor: `${COLORS.lavender}52`, backgroundColor: COLORS.surface, padding: 19, marginTop: 4 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroArt: { height: 150, alignItems: "center", justifyContent: "center", position: "relative" },
  moon: { position: "absolute", width: 45, height: 45, borderRadius: 25, borderWidth: 2, borderColor: COLORS.gold, top: 25, right: 42 },
  horizon: { position: "absolute", bottom: 17, width: 190, height: 40, borderTopWidth: 1, borderColor: `${COLORS.lavender}50`, borderRadius: 100 },
  heroTitle: { color: COLORS.text, fontSize: 25, fontWeight: "800", marginTop: 2 },
  rating: { flexDirection: "row", alignItems: "center", marginLeft: 10, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: COLORS.border },
  ratingText: { color: COLORS.muted, fontSize: 10, marginLeft: 5 },
  settingCard: { borderRadius: 21, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 15, marginTop: 12 },
  settingIcon: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  settingTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  chips: { flexDirection: "row", gap: 8, marginTop: 15 },
  chip: { flex: 1, minHeight: 36, borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  chipText: { color: COLORS.muted, fontSize: 11, fontWeight: "700", marginLeft: 5 },
  timerRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  timerChip: { borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 9 },
  timerActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  timerText: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  darkenRow: { minHeight: 71, flexDirection: "row", alignItems: "center", paddingHorizontal: 4, marginTop: 6 },
  check: { width: 25, height: 25, borderRadius: 9, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  checkActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
});
