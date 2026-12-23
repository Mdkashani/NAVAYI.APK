import { Ionicons } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { AudioRow, IconButton, NavayiScreen, SectionHeader, styles } from "@/components/navayi/ui";
import { getAppBackendServices } from "@/lib/backend/runtime";
import { toAudioItem, toPlayableTrack } from "@/lib/backend/audio-mapping";
import { startPlayback, usePlayerState } from "@/lib/player-store";

const KIND_LABELS: Record<string, string> = {
  story: "Stories",
  soundscape: "Soundscapes",
  meditation: "Meditations",
  voice: "Voices",
};

export default function ExploreScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const player = usePlayerState();
  const [query, setQuery] = useState("");
  const [selectedKind, setSelectedKind] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const contentQuery = useQuery({
    queryKey: ["navayi", "explore", "published"],
    queryFn: async () => (await getAppBackendServices()).content.list({ limit: 100 }),
  });
  const records = contentQuery.data ?? [];
  const kinds = useMemo(() => Array.from(new Set(records.map((record) => String(record.kind ?? "story")))), [records]);
  const filtered = useMemo(() => records.filter((record) => {
    const kindMatches = !selectedKind || record.kind === selectedKind;
    const searchText = `${String(record.title ?? "")} ${String(record.subtitle ?? "")} ${String(record.description ?? "")}`.toLocaleLowerCase();
    return kindMatches && searchText.includes(query.trim().toLocaleLowerCase());
  }), [records, query, selectedKind]);

  const play = async (record: (typeof records)[number]) => {
    setActionError(null);
    const track = toPlayableTrack(record);
    if (!track) {
      setActionError("This published item does not currently have a valid playable audio file.");
      return;
    }
    try {
      await startPlayback(track);
      const contentId = String(record.contentId ?? record.id);
      void getAppBackendServices().then((services) => services.history.record(contentId, 0)).catch(() => undefined);
      router.push("/player");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Playback could not be started.");
    }
  };

  const save = async (record: (typeof records)[number]) => {
    setActionError(null);
    try {
      await (await getAppBackendServices()).library.add(String(record.contentId ?? record.id));
      await queryClient.invalidateQueries({ queryKey: ["navayi", "library"] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "This item could not be saved.");
    }
  };

  return (
    <NavayiScreen>
      <View style={[styles.between, { marginBottom: 22 }]}>
        <View><Text style={styles.eyebrow}>DISCOVER</Text><Text style={[styles.title, { marginTop: 7 }]}>Find your next realm.</Text></View>
        <IconButton icon="refresh-outline" label="Refresh content" onPress={() => void contentQuery.refetch()} />
      </View>
      <View style={exploreStyles.search}>
        <Ionicons name="search-outline" size={19} color={COLORS.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Stories, rain, voices…" placeholderTextColor={COLORS.dim} style={exploreStyles.searchInput} />
      </View>

      <SectionHeader title="Browse published audio" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 18 }}>
        <Pressable onPress={() => setSelectedKind(null)} style={[exploreStyles.categoryCard, selectedKind === null && exploreStyles.categoryActive]}>
          <Text style={exploreStyles.categoryTitle}>All audio</Text><Text style={exploreStyles.categorySubtitle}>{records.length} published</Text>
        </Pressable>
        {kinds.map((kind) => {
          const count = records.filter((record) => record.kind === kind).length;
          return (
            <Pressable key={kind} onPress={() => setSelectedKind(selectedKind === kind ? null : kind)} style={[exploreStyles.categoryCard, selectedKind === kind && exploreStyles.categoryActive]}>
              <Text style={exploreStyles.categoryTitle}>{KIND_LABELS[kind] ?? kind}</Text>
              <Text style={exploreStyles.categorySubtitle}>{count} available</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHeader title="Recently published" action="Refresh" onAction={() => void contentQuery.refetch()} />
      {contentQuery.isLoading && <Text style={[styles.body, exploreStyles.state]}>Loading published audio…</Text>}
      {contentQuery.isError && <Text accessibilityRole="alert" style={exploreStyles.error}>Published audio could not be loaded. Check your connection or sign in again.</Text>}
      {actionError && <Text accessibilityRole="alert" style={exploreStyles.error}>{actionError}</Text>}
      {!contentQuery.isLoading && !contentQuery.isError && filtered.map((record) => {
        const item = toAudioItem(record);
        const track = toPlayableTrack(record);
        const isPlaying = Boolean(track && player.current?.id === track.id && player.playing);
        return (
          <View key={String(record.id)} style={exploreStyles.audioItem}>
            <View style={{ flex: 1 }}>
              <AudioRow item={item} playing={isPlaying} onPress={() => void play(record)} />
            </View>
            <IconButton icon="bookmark-outline" label={`Save ${item.title}`} onPress={() => void save(record)} />
          </View>
        );
      })}
      {!contentQuery.isLoading && !contentQuery.isError && filtered.length === 0 && (
        <View style={exploreStyles.empty}>
          <Ionicons name="leaf-outline" size={27} color={COLORS.dim} />
          <Text style={exploreStyles.emptyTitle}>{records.length === 0 ? "No published audio yet" : "No matching audio"}</Text>
          <Text style={styles.body}>{records.length === 0 ? "New audio will appear here after it is uploaded, approved and published." : "Try another search or clear the selected category."}</Text>
          {(query.length > 0 || selectedKind) && <Pressable onPress={() => { setQuery(""); setSelectedKind(null); }}><Text style={exploreStyles.clear}>Clear filters</Text></Pressable>}
        </View>
      )}
    </NavayiScreen>
  );
}

const exploreStyles = StyleSheet.create({
  search: { height: 50, borderRadius: 17, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, flexDirection: "row", alignItems: "center", paddingHorizontal: 15 },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14, marginLeft: 10 },
  categoryCard: { minWidth: 122, minHeight: 82, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 14, marginRight: 10, justifyContent: "center" },
  categoryActive: { borderColor: COLORS.teal, backgroundColor: `${COLORS.teal}16` },
  categoryTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  categorySubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 6 },
  audioItem: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingRight: 4 },
  state: { textAlign: "center", paddingVertical: 24 },
  error: { color: COLORS.danger, fontSize: 12, lineHeight: 18, paddingVertical: 12 },
  empty: { alignItems: "center", paddingVertical: 30, paddingHorizontal: 20, gap: 8 },
  emptyTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  clear: { color: COLORS.teal, fontWeight: "800", padding: 10 },
});
