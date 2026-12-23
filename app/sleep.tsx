import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { AmbientBackdrop, BackHeader, IconButton, InfoBanner, LivingLight, NavayiScreen, Pill, PrimaryButton, styles } from "@/components/navayi/ui";
import { clearSleepTimer, setSleepTimer, usePlayerState } from "@/lib/player-store";

const TIMERS = ["15 min", "30 min", "45 min", "End of story"];

function formatRemaining(milliseconds: number | null) {
  if (milliseconds === null) return "Off";
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function SleepScreen() {
  const router = useRouter();
  const player = usePlayerState();
  const [timer, setTimer] = useState("30 min");
  const [fadeOut, setFadeOut] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const remaining = player.duration > 0 ? Math.max(0, player.duration - player.currentTime) : 0;
  const timerSeconds = timer === "End of story" ? remaining : Number.parseInt(timer, 10) * 60;

  const startTimer = () => {
    setActionError(null);
    if (!player.current) {
      setActionError("Start a published audio track before setting its sleep timer.");
      return;
    }
    if (!Number.isFinite(timerSeconds) || timerSeconds <= 0) {
      setActionError("The audio duration is not available yet. Wait for playback to load or choose a timed option.");
      return;
    }
    try {
      setSleepTimer(timerSeconds, fadeOut ? 10 : 0);
      router.push("/player");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Sleep timer could not be started.");
    }
  };

  return (
    <NavayiScreen>
      <BackHeader title="Sleep & relaxation" subtitle="A softer ending to the day" right={<IconButton icon="headphones-outline" label="Player" onPress={() => router.push("/player")} />} />
      <AmbientBackdrop accent="lavender" secondary="teal" style={sleepStyles.hero} intensity={1.1}>
        <View style={sleepStyles.heroTop}><Pill accent="lavender">{player.current ? "CURRENT AUDIO" : "SLEEP SPACE"}</Pill><Text style={styles.tiny}>{player.status.toUpperCase()}</Text></View>
        <View style={sleepStyles.heroArt}><LivingLight accent="lavender" progress={player.duration > 0 ? player.currentTime / player.duration : 0} /><View style={sleepStyles.moon} /><View style={sleepStyles.horizon} /></View>
        <Text style={sleepStyles.heroTitle}>{player.current?.title ?? "Choose a sound first"}</Text>
        <Text style={styles.body}>{player.current?.subtitle ?? "Select published audio from Explore, then return here to set a timer."}</Text>
        <View style={[styles.row, { marginTop: 14 }]}><Text style={styles.tiny}>{player.current ? `${formatRemaining(player.sleepTimerRemainingMs)} timer remaining` : "No audio selected"}</Text></View>
      </AmbientBackdrop>

      <Text style={[styles.sectionTitle, { marginTop: 25 }]}>Sleep timer</Text>
      <Text style={[styles.body, { marginTop: 5 }]}>The timer controls the shared audio engine, not just this screen.</Text>
      <View style={sleepStyles.settingCard}>
        <View style={styles.between}><Text style={sleepStyles.settingTitle}>Stop playback after</Text><Text style={[styles.tiny, { color: COLORS.lavender }]}>{timer}</Text></View>
        <View style={sleepStyles.timerRow}>{TIMERS.map((item) => <Pressable key={item} onPress={() => setTimer(item)} style={[sleepStyles.timerChip, timer === item && sleepStyles.timerActive]}><Text style={[sleepStyles.timerText, timer === item && { color: COLORS.ink }]}>{item}</Text></Pressable>)}</View>
      </View>
      <Pressable onPress={() => setFadeOut((value) => !value)} style={sleepStyles.optionRow}>
        <View style={[sleepStyles.check, fadeOut && sleepStyles.checkActive]}>{fadeOut && <Ionicons name="checkmark" size={14} color={COLORS.ink} />}</View>
        <View style={{ flex: 1, marginLeft: 11 }}><Text style={sleepStyles.settingTitle}>Fade sound out gently</Text><Text style={styles.tiny}>Gradually lower volume during the final 10 seconds.</Text></View>
      </Pressable>
      {actionError && <Text accessibilityRole="alert" style={sleepStyles.error}>{actionError}</Text>}
      <InfoBanner icon="shield-checkmark-outline" title="Timer works across screens." body="Once started, the sleep timer stays active while you move between Home, Explore and Player. It also fades and stops the same shared audio session." accent="teal" />
      <View style={{ marginTop: 20 }}>
        {player.sleepTimerRemainingMs !== null
          ? <PrimaryButton title={`Cancel timer · ${formatRemaining(player.sleepTimerRemainingMs)}`} icon="close-circle-outline" onPress={clearSleepTimer} accent="blue" />
          : <PrimaryButton title="Start sleep timer" icon="timer-outline" onPress={startTimer} accent="blue" />}
      </View>
      {!player.current && <Pressable onPress={() => router.push("/explore")} style={sleepStyles.exploreLink}><Text style={sleepStyles.link}>Explore published audio</Text></Pressable>}
    </NavayiScreen>
  );
}

const sleepStyles = StyleSheet.create({
  hero: { minHeight: 300, borderRadius: 29, borderWidth: 1, borderColor: `${COLORS.lavender}52`, backgroundColor: COLORS.surface, padding: 19, marginTop: 4 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroArt: { height: 145, alignItems: "center", justifyContent: "center", position: "relative" },
  moon: { position: "absolute", width: 45, height: 45, borderRadius: 25, borderWidth: 2, borderColor: COLORS.gold, top: 25, right: 42 },
  horizon: { position: "absolute", bottom: 17, width: 190, height: 40, borderTopWidth: 1, borderColor: `${COLORS.lavender}50`, borderRadius: 100 },
  heroTitle: { color: COLORS.text, fontSize: 23, fontWeight: "800", marginTop: 2 },
  settingCard: { borderRadius: 21, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 15, marginTop: 12 },
  settingTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  timerRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  timerChip: { borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 9 },
  timerActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  timerText: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  optionRow: { minHeight: 71, flexDirection: "row", alignItems: "center", paddingHorizontal: 4, marginTop: 8 },
  check: { width: 25, height: 25, borderRadius: 9, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  checkActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  error: { color: COLORS.danger, fontSize: 12, paddingVertical: 12 },
  exploreLink: { alignItems: "center", padding: 12 },
  link: { color: COLORS.teal, fontWeight: "800" },
});
