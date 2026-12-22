import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/navayi";
import { useNavayiStore } from "@/constants/navayi-state";
import { AudioRow, NavayiScreen, SectionHeader, styles } from "@/components/navayi/ui";
import { getAppBackendServices } from "@/lib/backend/runtime";
import { toAudioItem, toPlayableTrack } from "@/lib/backend/audio-mapping";
import { startPlayback, usePlayerState } from "@/lib/player-store";
const FILTERS = ["Saved", "Created by me", "Favorites", "History", "Memories"];
export default function LibraryScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState(FILTERS[0]);
  const [playError, setPlayError] = useState<string | null>(null);
  const store = useNavayiStore(), player = usePlayerState();
  const libraryQuery = useQuery({ queryKey: ["navayi", "library"], queryFn: async () => (await getAppBackendServices()).library.list() });
  const items = useMemo(() => (libraryQuery.data ?? []).map((record) => ({ record, track: toPlayableTrack(record), item: toAudioItem(record) })), [libraryQuery.data]);
  const visibleItems = items.filter(({ item }) => {
    if (filter === "Created by me" || filter === "Memories") return false;
    if (filter === "Favorites") return store.saved.includes(item.title);
    if (filter === "History") return store.history.includes(item.title);
    return true;
  });
  const play = async (track: NonNullable<(typeof items)[number]["track"]>) => {
    setPlayError(null);
    try { await startPlayback(track); router.push("/player"); }
    catch (error) { setPlayError(error instanceof Error ? error.message : "Audio could not be started."); }
  };
  return (
    <NavayiScreen>
      <View style={styles.between}><View><Text style={styles.eyebrow}>YOUR LIBRARY</Text><Text style={[styles.title, { marginTop: 7 }]}>Keep what moves you.</Text></View><Ionicons name="bookmarks-outline" size={27} color={COLORS.lavender} /></View>
      <Text style={[styles.body, { marginTop: 9, maxWidth: 300 }]}>Your saved worlds and the sounds you were not ready to leave.</Text>
      <View style={libraryStyles.filterWrap}>{FILTERS.map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[libraryStyles.filter, item === filter && libraryStyles.filterActive]}><Text style={[libraryStyles.filterText, item === filter && { color: COLORS.ink }]}>{item}</Text></Pressable>)}</View>
      <SectionHeader title={`${filter} · ${visibleItems.length}`} />
      {libraryQuery.isLoading && <Text style={[styles.body, { textAlign: "center", paddingVertical: 24 }]}>Loading your Library…</Text>}
      {libraryQuery.isError && <Text accessibilityRole="alert" style={libraryStyles.error}>{libraryQuery.error instanceof Error ? libraryQuery.error.message : "Library could not be loaded."}</Text>}
      {playError && <Text accessibilityRole="alert" style={libraryStyles.error}>{playError}</Text>}
      {visibleItems.map(({ record, track, item }) => <AudioRow key={track?.id ?? record.id} item={item} playing={Boolean(track && player.current?.id === track.id)} onPress={() => { if (track) void play(track); else setPlayError("This published item has no playable media URL yet."); }} />)}
      {!libraryQuery.isLoading && !libraryQuery.isError && visibleItems.length === 0 && <Text style={[styles.body, { textAlign: "center", paddingVertical: 28 }]}>
        {filter === "Created by me" ? "Your created audio will appear here when the creation service is connected." :
          filter === "Memories" ? "No private memories have been saved." :
          filter === "Favorites" ? "No Library items are marked as favorites yet." :
          filter === "History" ? "Your listening history is empty." : "Your Library is empty. Add published audio from Explore."}
      </Text>}
    </NavayiScreen>
  );
}
const libraryStyles = StyleSheet.create({
  filterWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 22 },
  filter: { borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, paddingHorizontal: 13, paddingVertical: 9 },
  filterActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  filterText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  error: { color: COLORS.danger, fontSize: 12, paddingVertical: 12 },
});