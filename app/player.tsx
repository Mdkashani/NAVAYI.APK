import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/navayi";

import { seekPlayer, setPlaying, setPlayerRepeat, setPlayerVolume, skipToNext, skipToPrevious, usePlayerState } from "@/lib/player-store";
import { getAppBackendServices } from "@/lib/backend/runtime";
import type { RepeatMode } from "@/lib/audio-engine-core";
import { AmbientBackdrop, BackHeader, IconButton, LivingLight, NavayiScreen, Pill, PrimaryButton, ProgressBar, styles } from "@/components/navayi/ui";
function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
  const safe = Math.floor(seconds);
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}
export default function PlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ title?: string }>();
  const player = usePlayerState();
  const queryClient = useQueryClient();
  const [progressWidth, setProgressWidth] = useState(0);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const libraryQuery = useQuery({ queryKey: ["navayi", "library"], queryFn: async () => (await getAppBackendServices()).library.list() });
  const savedEntry = (libraryQuery.data ?? []).find((item) => String(item.contentId ?? "") === player.current?.id);
  const saved = Boolean(savedEntry);
  const lastHistoryCheckpoint = useRef(0);
  const title = player.current?.title ?? (typeof params.title === "string" ? params.title : "No audio selected");
  const subtitle = player.current?.subtitle || "NAVAYI Audio";
  const hasTrack = Boolean(player.current);
  const progress = player.duration > 0 ? player.currentTime / player.duration : 0;
  const repeatNext: RepeatMode = player.repeat === "off" ? "track" : player.repeat === "track" ? "queue" : "off";
  useEffect(() => {
    lastHistoryCheckpoint.current = 0;
    if (player.current?.id) {
      void getAppBackendServices().then((services) => services.history.record(player.current!.id, 0)).catch(() => undefined);
    }
  }, [player.current?.id]);
  useEffect(() => {
    if (!player.current?.id || !player.playing) return;
    const checkpoint = Math.floor(player.currentTime / 15) * 15;
    if (checkpoint < 15 || checkpoint === lastHistoryCheckpoint.current) return;
    lastHistoryCheckpoint.current = checkpoint;
    void getAppBackendServices().then((services) => services.history.record(player.current!.id, checkpoint)).catch(() => undefined);
  }, [player.current?.id, player.currentTime, player.playing]);
  const adjustVolume = () => setPlayerVolume(player.volume >= 0.9 ? 0.2 : Math.min(1, player.volume + 0.2));
  return (
    <NavayiScreen>
      <BackHeader title="Now listening" subtitle="Your sound, in motion" right={<IconButton icon="ellipsis-horizontal" label="More options" />} />
      <AmbientBackdrop accent="lavender" secondary="blue" style={playerStyles.stage} intensity={1.35}>
        <View style={playerStyles.stageTop}><Pill accent="lavender" icon="moon-outline">AUDIO PLAYER</Pill><Text style={styles.tiny}>{player.status.toUpperCase()}</Text></View>
        <View style={playerStyles.artwork}><LivingLight accent="lavender" progress={progress} /><View style={playerStyles.starOne} /><View style={playerStyles.starTwo} /><View style={playerStyles.cloudLine} /></View>
        <Text style={playerStyles.title}>{title}</Text>
        <Text style={playerStyles.subtitle}>{subtitle}</Text>
        <View style={{ marginTop: 12 }} onLayout={(event) => setProgressWidth(event.nativeEvent.layout.width)}>
          <Pressable accessibilityRole="adjustable" accessibilityLabel="Seek audio position" disabled={!hasTrack || player.duration <= 0 || progressWidth <= 0} onPress={(event) => {
            const position = Math.max(0, Math.min(1, event.nativeEvent.locationX / progressWidth));
            void seekPlayer(position * player.duration);
          }} style={{ minHeight: 48, justifyContent: "center", paddingVertical: 8 }}>
            <ProgressBar progress={progress} color={COLORS.lavender} height={5} />
          </Pressable>
        </View>
        <View style={styles.between}><Text style={styles.tiny}>{formatTime(player.currentTime)}</Text><Text style={styles.tiny}>{player.duration > 0 ? formatTime(player.duration) : "--:--"}</Text></View>
      </AmbientBackdrop>
      {libraryError && <Text accessibilityRole="alert" style={playerStyles.error}>{libraryError}</Text>}
      {!hasTrack && <View style={playerStyles.notice}><Ionicons name="information-circle-outline" size={19} color={COLORS.gold} /><Text style={playerStyles.noticeText}>No playable audio source is attached to this item yet. Playback controls will become available when a real audio asset is loaded from your Library or backend.</Text></View>}
      {player.error && <Text accessibilityRole="alert" style={playerStyles.error}>{player.error}</Text>}
      <View style={playerStyles.controlRow}>
        <IconButton icon="repeat" tint={player.repeat === "off" ? COLORS.text : COLORS.lavender} label={`Repeat ${player.repeat}`} onPress={() => setPlayerRepeat(repeatNext)} />
        <IconButton icon="play-skip-back" label="Previous" disabled={!hasTrack || player.queueCount < 2} onPress={skipToPrevious} />
        <Pressable disabled={!hasTrack} onPress={() => setPlaying(!player.playing)} style={({ pressed }) => [playerStyles.playButton, (!hasTrack || pressed) && { opacity: 0.5 }]}><Ionicons name={player.playing ? "pause" : "play"} size={28} color={COLORS.ink} /></Pressable>
        <IconButton icon="play-skip-forward" label="Next" disabled={!hasTrack || player.queueCount < 2} onPress={skipToNext} />
        <IconButton icon={saved ? "heart" : "heart-outline"} tint={saved ? COLORS.warm : COLORS.text} label={saved ? "Remove from Library" : "Save to Library"} disabled={!hasTrack || libraryQuery.isLoading} onPress={() => {
          void (async () => {
            if (!player.current) return;
            setLibraryError(null);
            try {
              const services = await getAppBackendServices();
              if (savedEntry) await services.library.remove(String(savedEntry.id));
              else await services.library.add(player.current.id);
              await queryClient.invalidateQueries({ queryKey: ["navayi", "library"] });
            } catch (error) {
              setLibraryError(error instanceof Error ? error.message : "Library could not be updated.");
            }
          })();
        }} />
      </View>
      <View style={playerStyles.controlPanel}>
        <View style={styles.between}><View style={styles.row}><Ionicons name="volume-medium-outline" size={18} color={COLORS.muted} /><Text style={playerStyles.panelLabel}>Volume</Text></View><Text style={styles.tiny}>{Math.round(player.volume * 100)}%</Text></View>
        <Pressable disabled={!hasTrack} onPress={adjustVolume} style={playerStyles.slider}><View style={[playerStyles.sliderFill, { width: `${player.volume * 100}%` }]} /><View style={[playerStyles.sliderKnob, { left: `${player.volume * 100 - 2}%` }]} /></Pressable>
      </View>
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
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 9, borderWidth: 1, borderColor: `${COLORS.gold}55`, borderRadius: 16, padding: 13, marginTop: 15 },
  noticeText: { flex: 1, color: COLORS.muted, fontSize: 12, lineHeight: 18 },
  error: { color: "#FF8D8D", fontSize: 12, marginTop: 10 },
});
