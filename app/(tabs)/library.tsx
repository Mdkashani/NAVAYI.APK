import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AUDIO_ITEMS, COLORS } from "@/constants/navayi";
import { useNavayiStore } from "@/constants/navayi-state";
import { AudioRow, MiniPlayer, NavayiScreen, Pill, SectionHeader, styles } from "@/components/navayi/ui";

const FILTERS = ["Saved", "Created by me", "Favorites", "History", "Memories"];

export default function LibraryScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState(FILTERS[0]);
  const store = useNavayiStore();
  const allItems = [...store.created, ...AUDIO_ITEMS.filter((item) => !store.created.some((created) => created.title === item.title))];
  const items = filter === "Created by me" ? store.created : filter === "Favorites" ? allItems.filter((item) => store.saved.includes(item.title)) : filter === "History" ? allItems.filter((item) => store.history.includes(item.title)) : filter === "Memories" ? AUDIO_ITEMS.slice(2, 3) : allItems;
  return (
    <NavayiScreen>
      <View style={styles.between}><View><Text style={styles.eyebrow}>YOUR LIBRARY</Text><Text style={[styles.title, { marginTop: 7 }]}>Keep what moves you.</Text></View><Ionicons name="bookmarks-outline" size={27} color={COLORS.lavender} /></View>
      <Text style={[styles.body, { marginTop: 9, maxWidth: 300 }]}>Your saved worlds, personal mixes and the sounds you were not ready to leave.</Text>
      <View style={libraryStyles.filterWrap}>{FILTERS.map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[libraryStyles.filter, item === filter && libraryStyles.filterActive]}><Text style={[libraryStyles.filterText, item === filter && { color: COLORS.ink }]}>{item}</Text></Pressable>)}</View>
      {filter === "Memories" && <View style={libraryStyles.memoryCard}><View style={libraryStyles.memoryIcon}><Ionicons name="heart-outline" size={22} color={COLORS.warm} /></View><View style={{ flex: 1, marginLeft: 12 }}><Pill accent="warm">PRIVATE SPACE</Pill><Text style={libraryStyles.memoryTitle}>Voices to remember</Text><Text style={styles.tiny}>A quiet collection for familiar moments.</Text></View><Ionicons name="chevron-forward" size={18} color={COLORS.muted} /></View>}
      <SectionHeader title={`${filter} · ${items.length}`} action="Sort" />
      {items.map((item, index) => <AudioRow key={`${item.title}-${index}`} item={item} playing={index === 0 && filter === "History"} onPress={() => router.push({ pathname: "/player", params: { title: item.title } })} />)}
      {items.length === 0 && <Text style={[styles.body, { textAlign: "center", paddingVertical: 28 }]}>Nothing here yet. Save a realm or create your first experience in Studio.</Text>}
      <View style={libraryStyles.collectionCard}><View style={styles.between}><View><Text style={styles.eyebrow}>PERSONAL COLLECTION</Text><Text style={libraryStyles.collectionTitle}>Slow Sunday</Text></View><Ionicons name="ellipsis-horizontal" size={21} color={COLORS.muted} /></View><Text style={[styles.body, { marginTop: 8 }]}>Rain, soft voices and low light. 7 experiences.</Text><View style={libraryStyles.collectionBottom}><View style={libraryStyles.miniStack}><View style={[libraryStyles.stackDot, { backgroundColor: COLORS.lavender }]} /><View style={[libraryStyles.stackDot, { backgroundColor: COLORS.teal, marginLeft: -8 }]} /><View style={[libraryStyles.stackDot, { backgroundColor: COLORS.warm, marginLeft: -8 }]} /></View><Text style={styles.tiny}>Edited 2 days ago</Text></View></View>
      <MiniPlayer />
    </NavayiScreen>
  );
}

const libraryStyles = StyleSheet.create({
  filterWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 22 },
  filter: { borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, paddingHorizontal: 13, paddingVertical: 9 },
  filterActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  filterText: { color: COLORS.muted, fontSize: 12, fontWeight: "700" },
  memoryCard: { borderRadius: 21, borderWidth: 1, borderColor: `${COLORS.warm}45`, backgroundColor: `${COLORS.warm}0D`, padding: 13, flexDirection: "row", alignItems: "center", marginTop: 19 },
  memoryIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: `${COLORS.warm}1F`, alignItems: "center", justifyContent: "center" },
  memoryTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginTop: 7, marginBottom: 2 },
  collectionCard: { borderRadius: 23, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, padding: 18, marginTop: 18 },
  collectionTitle: { color: COLORS.text, fontSize: 20, fontWeight: "800", marginTop: 6 },
  collectionBottom: { flexDirection: "row", alignItems: "center", marginTop: 17 },
  miniStack: { flexDirection: "row", alignItems: "center", marginRight: 10 },
  stackDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.surface },
});
