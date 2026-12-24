import { Ionicons } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { AudioRow, IconButton, NavayiScreen, SectionHeader, styles } from "@/components/navayi/ui";
import { getAppBackendServices } from "@/lib/backend/runtime";
import { toAudioItem, toPlayableTrack } from "@/lib/backend/audio-mapping";
import type { EntityRecord } from "@/lib/backend/services";
import { seekPlayer, startPlayback, usePlayerState } from "@/lib/player-store";
import { groupSavedItemsIntoWeeklyAlbums, type SavedMemoryItem } from "@/lib/voice-memory/domain";

const FILTERS = ["Saved", "Created by me", "Favorites", "History", "Weekly albums", "Memories"] as const;
type Filter = (typeof FILTERS)[number];
type MemoryRecord = EntityRecord & { title?: string; body?: string; createdAt?: string };
type WeeklySource =
  | { kind: "audio"; record: EntityRecord }
  | { kind: "memory"; record: MemoryRecord };

function recordId(record: EntityRecord) {
  return String(record.contentId ?? record.id ?? "");
}

export default function LibraryScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("Saved");
  const [memoryTitle, setMemoryTitle] = useState("");
  const [memoryBody, setMemoryBody] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedAlbumKey, setSelectedAlbumKey] = useState<string | null>(null);
  const player = usePlayerState();

  const libraryQuery = useQuery({ queryKey: ["navayi", "library"], queryFn: async () => (await getAppBackendServices()).library.list() });
  const createdQuery = useQuery({ queryKey: ["navayi", "created"], queryFn: async () => (await getAppBackendServices()).content.listMine(), enabled: filter === "Created by me" });
  const historyQuery = useQuery({ queryKey: ["navayi", "history"], queryFn: async () => (await getAppBackendServices()).history.list(), enabled: filter === "History" });
  const memoriesQuery = useQuery({ queryKey: ["navayi", "memories"], queryFn: async () => (await getAppBackendServices()).memory.list() as Promise<MemoryRecord[]>, enabled: filter === "Memories" });
  const weeklySourceQuery = useQuery({
    queryKey: ["navayi", "weekly-album-source"],
    queryFn: async () => {
      const services = await getAppBackendServices();
      const [audio, memories] = await Promise.all([services.library.list(), services.memory.list()]);
      return { audio, memories: memories as MemoryRecord[] };
    },
    enabled: filter === "Weekly albums",
  });

  const libraryItems = useMemo(() => (libraryQuery.data ?? []).map((record) => ({ record, item: toAudioItem(record), track: toPlayableTrack(record) })), [libraryQuery.data]);
  const weeklyData = useMemo(() => {
    const items: SavedMemoryItem[] = [];
    const sources = new Map<string, WeeklySource>();
    for (const record of weeklySourceQuery.data?.audio ?? []) {
      const savedAt = typeof record.createdAt === "string" ? record.createdAt : typeof record.savedAt === "string" ? record.savedAt : null;
      if (!savedAt) continue;
      const id = `audio:${String(record.id)}`;
      items.push({ id, title: typeof record.title === "string" ? record.title : "Saved audio", savedAt, isSaved: true, contentType: "audio" });
      sources.set(id, { kind: "audio", record });
    }
    for (const record of weeklySourceQuery.data?.memories ?? []) {
      if (typeof record.createdAt !== "string") continue;
      const id = `memory:${String(record.id)}`;
      items.push({ id, title: record.title ?? "Private memory", savedAt: record.createdAt, isSaved: true, contentType: "memory" });
      sources.set(id, { kind: "memory", record });
    }
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    return { albums: groupSavedItemsIntoWeeklyAlbums(items, timeZone), sources };
  }, [weeklySourceQuery.data]);
  const selectedAlbum = weeklyData.albums.find((album) => album.key === selectedAlbumKey) ?? weeklyData.albums[0];
  const activeQuery = filter === "Created by me" ? createdQuery : filter === "History" ? historyQuery : filter === "Memories" ? memoriesQuery : filter === "Weekly albums" ? weeklySourceQuery : libraryQuery;
  const visibleItems = filter === "Favorites"
    ? libraryItems.filter(({ record }) => record.isFavorite === true)
    : libraryItems;

  const play = async (record: EntityRecord, resume = false) => {
    setActionError(null);
    const track = toPlayableTrack(record);
    if (!track) { setActionError("This item has no valid published audio file."); return; }
    try {
      await startPlayback(track);
      const contentId = recordId(record);
      const position = typeof record.positionSeconds === "number" ? record.positionSeconds : 0;
      if (resume && position > 0) await seekPlayer(position);
      void getAppBackendServices().then((services) => services.history.record(contentId, resume ? position : 0)).catch(() => undefined);
      router.push("/player");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Playback could not be started.");
    }
  };

  const toggleFavorite = async (record: EntityRecord) => {
    try {
      await (await getAppBackendServices()).library.setFavorite(String(record.id), record.isFavorite !== true);
      await queryClient.invalidateQueries({ queryKey: ["navayi", "library"] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Favorite status could not be updated.");
    }
  };

  const removeSaved = async (record: EntityRecord) => {
    try {
      await (await getAppBackendServices()).library.remove(String(record.id));
      await queryClient.invalidateQueries({ queryKey: ["navayi", "library"] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "This item could not be removed.");
    }
  };

  const saveMemory = async () => {
    setActionError(null);
    try {
      await (await getAppBackendServices()).memory.create({ title: memoryTitle, body: memoryBody });
      setMemoryTitle(""); setMemoryBody("");
      await queryClient.invalidateQueries({ queryKey: ["navayi", "memories"] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Private memory could not be saved.");
    }
  };

  const deleteMemory = async (id: string) => {
    try {
      await (await getAppBackendServices()).memory.remove(id);
      await queryClient.invalidateQueries({ queryKey: ["navayi", "memories"] });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Memory could not be deleted.");
    }
  };

  const contentRecords = filter === "Created by me" ? (createdQuery.data ?? []) : filter === "History" ? (historyQuery.data ?? []) : [];
  const memoryRecords = memoriesQuery.data ?? [];

  return (
    <NavayiScreen>
      <View style={styles.between}>
        <View><Text style={styles.eyebrow}>YOUR LIBRARY</Text><Text style={[styles.title, { marginTop: 7 }]}>Keep what moves you.</Text></View>
        <Ionicons name="bookmarks-outline" size={27} color={COLORS.lavender} />
      </View>
      <Text style={[styles.body, { marginTop: 9, maxWidth: 300 }]}>Your saved audio, creations, listening history and private memories.</Text>
      <View style={libraryStyles.filterWrap}>
        {FILTERS.map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[libraryStyles.filter, item === filter && libraryStyles.filterActive]}><Text style={[libraryStyles.filterText, item === filter && { color: COLORS.ink }]}>{item}</Text></Pressable>)}
      </View>

      <SectionHeader title={`${filter} · ${filter === "Memories" ? memoryRecords.length : filter === "Weekly albums" ? weeklyData.albums.length : filter === "Created by me" || filter === "History" ? contentRecords.length : visibleItems.length}`} />
      {activeQuery.isLoading && <Text style={[styles.body, libraryStyles.state]}>Loading your {filter.toLowerCase()}…</Text>}
      {activeQuery.isError && <Text accessibilityRole="alert" style={libraryStyles.error}>{activeQuery.error instanceof Error ? activeQuery.error.message : "This Library section could not be loaded."}</Text>}
      {actionError && <Text accessibilityRole="alert" style={libraryStyles.error}>{actionError}</Text>}

      {(filter === "Saved" || filter === "Favorites") && !libraryQuery.isLoading && !libraryQuery.isError && visibleItems.map(({ record, item, track }) => (
        <View key={String(record.id)} style={libraryStyles.itemRow}>
          <View style={{ flex: 1 }}><AudioRow item={item} playing={Boolean(track && player.current?.id === track.id && player.playing)} onPress={() => void play(record)} /></View>
          <View style={libraryStyles.actions}>
            <IconButton icon={record.isFavorite === true ? "heart" : "heart-outline"} tint={record.isFavorite === true ? COLORS.warm : COLORS.muted} label="Toggle favorite" onPress={() => void toggleFavorite(record)} />
            <IconButton icon="bookmark" tint={COLORS.muted} label="Remove from saved" onPress={() => void removeSaved(record)} />
          </View>
        </View>
      ))}

      {(filter === "Created by me" || filter === "History") && !activeQuery.isLoading && !activeQuery.isError && contentRecords.map((record) => (
        <View key={String(record.id)} style={libraryStyles.itemRow}>
          <View style={{ flex: 1 }}><AudioRow item={toAudioItem(record)} playing={Boolean(player.current?.id === recordId(record) && player.playing)} onPress={() => void play(record, filter === "History")} /></View>
          {filter === "History" && <Text style={libraryStyles.position}>{typeof record.positionSeconds === "number" ? `${Math.floor(record.positionSeconds / 60)}:${String(Math.floor(record.positionSeconds % 60)).padStart(2, "0")}` : ""}</Text>}
        </View>
      ))}


      {filter === "Weekly albums" && !weeklySourceQuery.isLoading && !weeklySourceQuery.isError && (
        <View style={libraryStyles.weeklySection}>
          {weeklyData.albums.map((album) => (
            <Pressable
              key={album.key}
              onPress={() => setSelectedAlbumKey(album.key)}
              style={[libraryStyles.weeklyAlbum, selectedAlbum?.key === album.key && libraryStyles.weeklyAlbumActive]}
            >
              <View style={styles.between}>
                <Text style={libraryStyles.weeklyTitle}>{album.title}</Text>
                <Ionicons name="albums-outline" size={20} color={COLORS.lavender} />
              </View>
              <Text style={libraryStyles.weeklyMeta}>{album.itemCount} items · {album.weekStart} — {album.weekEnd}</Text>
            </Pressable>
          ))}
          {selectedAlbum && (
            <View style={libraryStyles.weeklyDetail}>
              <SectionHeader title={`${selectedAlbum.title} · ${selectedAlbum.itemCount}`} />
              {selectedAlbum.itemIds.map((id) => {
                const source = weeklyData.sources.get(id);
                if (!source) return null;
                if (source.kind === "audio") {
                  const record = source.record;
                  const track = toPlayableTrack(record);
                  return (
                    <View key={id} style={libraryStyles.itemRow}>
                      <View style={{ flex: 1 }}>
                        <AudioRow
                          item={toAudioItem(record)}
                          playing={Boolean(track && player.current?.id === track.id && player.playing)}
                          onPress={() => void play(record)}
                        />
                      </View>
                    </View>
                  );
                }
                return (
                  <View key={id} style={libraryStyles.memoryCard}>
                    <Text style={libraryStyles.memoryTitle}>{source.record.title ?? "Private memory"}</Text>
                    <Text style={styles.body}>{source.record.body ?? ""}</Text>
                    <Text style={libraryStyles.weeklyMeta}>یادداشت متنی · قابل خواندن، بدون فایل صوتی</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}

      {filter === "Memories" && (
        <View style={libraryStyles.memoryComposer}>
          <Text style={libraryStyles.memoryHeading}>Save a private memory</Text>
          <TextInput value={memoryTitle} onChangeText={setMemoryTitle} placeholder="Title" placeholderTextColor={COLORS.dim} style={libraryStyles.input} maxLength={120} />
          <TextInput value={memoryBody} onChangeText={setMemoryBody} placeholder="Write something you want to keep…" placeholderTextColor={COLORS.dim} style={[libraryStyles.input, libraryStyles.multiline]} multiline maxLength={5000} />
          <Pressable disabled={!memoryTitle.trim() || !memoryBody.trim()} onPress={() => void saveMemory()} style={[libraryStyles.saveButton, (!memoryTitle.trim() || !memoryBody.trim()) && { opacity: 0.45 }]}><Text style={libraryStyles.saveText}>Save memory</Text></Pressable>
          <Text style={libraryStyles.privacyNote}>Private to your account. You can delete each memory here. These notes are not used to infer emotions or generate a profile.</Text>
          {!memoriesQuery.isLoading && !memoriesQuery.isError && memoryRecords.map((memory) => (
            <View key={String(memory.id)} style={libraryStyles.memoryCard}>
              <View style={styles.between}><Text style={libraryStyles.memoryTitle}>{memory.title ?? "Untitled memory"}</Text><IconButton icon="trash-outline" label="Delete memory" onPress={() => void deleteMemory(String(memory.id))} /></View>
              <Text style={styles.body}>{memory.body ?? ""}</Text>
            </View>
          ))}
        </View>
      )}

      {!activeQuery.isLoading && !activeQuery.isError && (
        filter === "Memories" ? memoryRecords.length === 0 && <Text style={[styles.body, libraryStyles.empty]}>No private memories saved yet.</Text>
        : filter === "Weekly albums" ? weeklyData.albums.length === 0 && <Text style={[styles.body, libraryStyles.empty]}>No weekly albums yet. Save audio or a private memory and it will appear here in your local week.</Text>
        : (filter === "Created by me" || filter === "History") ? contentRecords.length === 0 && <Text style={[styles.body, libraryStyles.empty]}>{filter === "Created by me" ? "You have not published any audio creations yet. Content appears here after your own audio is uploaded and published." : "Your listening history is empty. Play a published item to start building it."}</Text>
        : visibleItems.length === 0 && <Text style={[styles.body, libraryStyles.empty]}>{filter === "Favorites" ? "You have not marked any saved audio as a favorite." : "Your Library is empty. Save published audio from Explore."}</Text>
      )}
    </NavayiScreen>
  );
}

const libraryStyles = StyleSheet.create({
  filterWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 22 },
  filter: { borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, paddingHorizontal: 13, paddingVertical: 9 },
  filterActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  filterText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  state: { textAlign: "center", paddingVertical: 24 },
  error: { color: COLORS.danger, fontSize: 12, paddingVertical: 12 },
  empty: { textAlign: "center", paddingVertical: 28 },
  itemRow: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingRight: 4 },
  actions: { flexDirection: "row", alignItems: "center" },
  position: { color: COLORS.muted, fontSize: 11, marginLeft: 6 },
  memoryComposer: { borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 14, marginTop: 6 },
  memoryHeading: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, paddingHorizontal: 12, paddingVertical: 11, color: COLORS.text, marginTop: 8, fontSize: 13 },
  multiline: { minHeight: 94, textAlignVertical: "top" },
  saveButton: { backgroundColor: COLORS.teal, borderRadius: 13, alignItems: "center", padding: 12, marginTop: 10 },
  saveText: { color: COLORS.ink, fontWeight: "800" },
  privacyNote: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 9 },
  memoryCard: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 12, marginTop: 12, gap: 6 },
  weeklySection: { marginTop: 4, gap: 10 },
  weeklyAlbum: { borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 14 },
  weeklyAlbumActive: { borderColor: COLORS.lavender, backgroundColor: `${COLORS.lavender}12` },
  weeklyTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800" },
  weeklyMeta: { color: COLORS.muted, fontSize: 11, marginTop: 7 },
  weeklyDetail: { marginTop: 8, paddingTop: 4 },
  memoryTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", flex: 1 },
});
