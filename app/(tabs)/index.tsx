import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import ThreeHouseScene from "@/components/navayi/three-house-scene";
import type { HouseFeature } from "@/lib/scene/house-scene";
import { MoonLogo } from "@/components/navayi/moon-logo";
import { AudioRow, BrandMark, IconButton, LivingLight, NavayiScreen, Pill, SectionHeader, styles } from "@/components/navayi/ui";
import { getAppBackendServices } from "@/lib/backend/runtime";
import { toAudioItem, toPlayableTrack } from "@/lib/backend/audio-mapping";
import { startPlayback, usePlayerState } from "@/lib/player-store";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const safe = Math.floor(seconds);
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const player = usePlayerState();
  const contentQuery = useQuery({
    queryKey: ["navayi", "home", "published"],
    queryFn: async () => (await getAppBackendServices()).content.list({ limit: 6 }),
  });
  const now = new Date();
  const dateLabel = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const progress = player.duration > 0 ? Math.max(0, Math.min(1, player.currentTime / player.duration)) : 0;
  const handleHouseFeature = (feature: HouseFeature) => {
    const routes: Record<HouseFeature, string> = {
      "living-light": "/lighting",
      soundscapes: "/explore",
      "live-conversation": "/voice",
      sleep: "/sleep",
      "living-memory": "/memory",
      "memories-album": "/memory",
      vip: "/vip",
      library: "/library",
      create: "/create",
    };
    router.push(routes[feature] as Href);
  };

  const play = async (record: NonNullable<typeof contentQuery.data>[number]) => {
    const track = toPlayableTrack(record);
    if (!track) return;
    try {
      await startPlayback(track);
      void getAppBackendServices().then((services) => services.history.record(String(record.contentId ?? record.id), 0)).catch(() => undefined);
      router.push("/player");
    } catch {
      // The Player screen exposes the engine's actual error state.
      router.push("/player");
    }
  };

  return (
    <NavayiScreen>
      <View style={[styles.between, { marginBottom: 24 }]}>
        <BrandMark />
        <IconButton icon="notifications-outline" label="Notifications" />
      </View>

      <Text style={styles.eyebrow}>{dateLabel.toLocaleUpperCase()}</Text>
      <Text style={[styles.title, { marginTop: 8, maxWidth: 310 }]}>Welcome home.</Text>
      <Text style={[styles.body, { marginTop: 9, maxWidth: 300 }]}>Walk through the courtyard. Every object opens a quiet moment.</Text>

      <View style={{ marginTop: 8, marginBottom: 6 }}><MoonLogo /></View>
      <View style={{ marginTop: 20 }}><ThreeHouseScene onFeaturePress={handleHouseFeature} height={340} /></View>

      <SectionHeader title="Now playing" action="Open player" onAction={() => router.push("/player")} />
      {player.current ? (
        <Pressable onPress={() => router.push("/player")} style={({ pressed }) => [homeStyles.nowPlaying, pressed && { opacity: 0.8 }]}>
          <View style={homeStyles.continueArtwork}><LivingLight compact accent="lavender" progress={progress} /></View>
          <View style={{ flex: 1, marginLeft: 14, minWidth: 0 }}>
            <Pill accent="lavender">{player.playing ? "PLAYING" : player.status.toUpperCase()}</Pill>
            <Text numberOfLines={1} style={homeStyles.continueTitle}>{player.current.title}</Text>
            <Text numberOfLines={1} style={homeStyles.continueMeta}>{player.current.subtitle || "NAVAYI Audio"} · {formatTime(player.currentTime)} / {formatTime(player.duration)}</Text>
            <View style={homeStyles.progressTrack}><View style={[homeStyles.progressFill, { width: `${progress * 100}%` }]} /></View>
          </View>
          <IconButton icon="chevron-forward" label="Open current audio" />
        </Pressable>
      ) : (
        <View style={homeStyles.emptyCard}>
          <Ionicons name="headset-outline" size={22} color={COLORS.dim} />
          <Text style={homeStyles.emptyTitle}>Nothing is playing</Text>
          <Text style={styles.body}>Choose a published sound from Explore to begin listening.</Text>
          <Pressable onPress={() => router.push("/explore")}><Text style={homeStyles.link}>Explore audio</Text></Pressable>
        </View>
      )}

      <SectionHeader title="Recently published" action="Explore" onAction={() => router.push("/explore")} />
      {contentQuery.isLoading && <Text style={[styles.body, { textAlign: "center", paddingVertical: 20 }]}>Loading published audio…</Text>}
      {contentQuery.isError && <Text accessibilityRole="alert" style={homeStyles.error}>Published audio is temporarily unavailable.</Text>}
      {!contentQuery.isLoading && !contentQuery.isError && (contentQuery.data ?? []).map((record) => (
        <AudioRow key={String(record.id)} item={toAudioItem(record)} onPress={() => void play(record)} playing={Boolean(player.playing && player.current?.id === String(record.contentId ?? record.id))} />
      ))}
      {!contentQuery.isLoading && !contentQuery.isError && (contentQuery.data ?? []).length === 0 && (
        <View style={homeStyles.emptyCard}>
          <Text style={homeStyles.emptyTitle}>Your courtyard is waiting for its first sound</Text>
          <Text style={styles.body}>Published audio will appear here when the content team uploads and releases it.</Text>
        </View>
      )}
    </NavayiScreen>
  );
}

const homeStyles = StyleSheet.create({
  nowPlaying: { minHeight: 96, borderRadius: 22, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 12, flexDirection: "row", alignItems: "center" },
  continueArtwork: { width: 73, height: 73, borderRadius: 20, backgroundColor: `${COLORS.lavender}18`, alignItems: "center", justifyContent: "center" },
  continueTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800", marginTop: 7 },
  continueMeta: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  progressTrack: { height: 4, borderRadius: 3, backgroundColor: COLORS.border, marginTop: 9, overflow: "hidden" },
  progressFill: { height: 4, borderRadius: 3, backgroundColor: COLORS.lavender },
  emptyCard: { borderRadius: 22, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 18, alignItems: "center", gap: 8 },
  emptyTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", textAlign: "center" },
  link: { color: COLORS.teal, fontWeight: "800", padding: 8 },
  error: { color: COLORS.danger, fontSize: 12, paddingVertical: 12 },
});
