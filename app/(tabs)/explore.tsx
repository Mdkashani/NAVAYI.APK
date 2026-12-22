import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { AUDIO_ITEMS, CATEGORIES, COLORS, REALMS } from "@/constants/navayi";
import { AudioRow, IconButton, NavayiScreen, Pill, RealmCard, SectionHeader, styles } from "@/components/navayi/ui";

export default function ExploreScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const filtered = AUDIO_ITEMS.filter((item) => `${item.title} ${item.subtitle}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <NavayiScreen>
      <View style={[styles.between, { marginBottom: 22 }]}><View><Text style={styles.eyebrow}>DISCOVER</Text><Text style={[styles.title, { marginTop: 7 }]}>Find your next realm.</Text></View><IconButton icon="options-outline" label="Filters" /></View>
      <View style={exploreStyles.search}><Ionicons name="search-outline" size={19} color={COLORS.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="Stories, rain, voices…" placeholderTextColor={COLORS.dim} style={exploreStyles.searchInput} /></View>

      <SectionHeader title="Browse by feeling" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 18 }}>
        {CATEGORIES.map((category) => (
          <Pressable key={category.title} onPress={() => setQuery(category.title.split(" ")[0])} style={({ pressed }) => [exploreStyles.categoryCard, { borderColor: `${COLORS[category.accent]}50` }, pressed && { opacity: 0.75 }]}> 
            <View style={[exploreStyles.categoryIcon, { backgroundColor: `${COLORS[category.accent]}18` }]}><Ionicons name={category.icon} size={20} color={COLORS[category.accent]} /></View>
            <Text style={exploreStyles.categoryTitle}>{category.title}</Text><Text style={exploreStyles.categorySubtitle}>{category.subtitle}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader title="Popular, then personal" action="Refresh" />
      <View style={exploreStyles.discoveryCard}>
        <View style={styles.between}><Pill accent="gold" icon="sparkles-outline">SMART DISCOVERY</Pill><Text style={styles.tiny}>Curated for you</Text></View>
        <Text style={exploreStyles.discoveryTitle}>The night is full of small sounds.</Text>
        <Text style={styles.body}>A rotating mix of what people love and what fits your listening rhythm.</Text>
        <View style={[styles.row, { marginTop: 15 }]}><View style={exploreStyles.dot} /><Text style={styles.tiny}>42 new experiences this week</Text></View>
      </View>

      <SectionHeader title="A little closer to sleep" action="See all" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
        {REALMS.map((realm) => <RealmCard key={realm.title} {...realm} onPress={() => router.push("/player")} />)}
      </ScrollView>

      <SectionHeader title="Selected on YouTube" action="View all" onAction={() => Linking.openURL("https://www.youtube.com/results?search_query=quiet+rain+soundscape")} />
      <Pressable onPress={() => Linking.openURL("https://www.youtube.com/results?search_query=quiet+rain+soundscape")} style={({ pressed }) => [exploreStyles.youtubeCard, pressed && { opacity: 0.72 }]}>
        <View style={exploreStyles.youtubeArtwork}><Ionicons name="logo-youtube" size={28} color={COLORS.warm} /></View>
        <View style={{ flex: 1, marginLeft: 13 }}><Pill accent="warm">REFERENCED CONTENT</Pill><Text style={exploreStyles.youtubeTitle}>Quiet places to listen to rain</Text><Text style={styles.tiny}>YouTube · 18 min · selected for Night Worlds</Text></View>
        <Ionicons name="open-outline" size={18} color={COLORS.muted} />
      </Pressable>

      <SectionHeader title={query ? "Matching experiences" : "Keep exploring"} />
      {filtered.slice(0, 4).map((item) => <AudioRow key={item.title} item={item} onPress={() => router.push("/player")} />)}
      {filtered.length === 0 && <Text style={[styles.body, { textAlign: "center", paddingVertical: 30 }]}>No realm found yet. Try “rain”, “story” or “voice”.</Text>}
    </NavayiScreen>
  );
}

const exploreStyles = StyleSheet.create({
  audioLine: { flexDirection: "row", alignItems: "center", gap: 7 },
  search: { height: 50, borderRadius: 17, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, flexDirection: "row", alignItems: "center", paddingHorizontal: 15 },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14, marginLeft: 10 },
  categoryCard: { width: 142, minHeight: 128, borderRadius: 21, borderWidth: 1, backgroundColor: COLORS.surface, padding: 14, marginRight: 11 },
  categoryIcon: { width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  categoryTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginTop: 11 },
  categorySubtitle: { color: COLORS.muted, fontSize: 11, lineHeight: 15, marginTop: 4 },
  discoveryCard: { borderRadius: 24, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: `${COLORS.gold}42`, padding: 18 },
  discoveryTitle: { color: COLORS.text, fontSize: 20, lineHeight: 25, fontWeight: "800", marginTop: 17, marginBottom: 7, maxWidth: 270 },
  dot: { width: 7, height: 7, borderRadius: 5, backgroundColor: COLORS.gold, marginRight: 8 },
  youtubeCard: { borderRadius: 21, padding: 12, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, flexDirection: "row", alignItems: "center" },
  youtubeArtwork: { width: 65, height: 65, borderRadius: 18, backgroundColor: `${COLORS.warm}16`, alignItems: "center", justifyContent: "center" },
  youtubeTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginTop: 8, marginBottom: 5 },
});
