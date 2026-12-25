import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { COLORS, MOODS, REALMS } from "@/constants/navayi";
import { CourtyardHouse } from "@/components/navayi/courtyard-house";
import { MoonLogo } from "@/components/navayi/moon-logo";
import { HouseScene, type HouseHotspot } from "@/components/navayi/house-scene";
import {
  BrandMark,
  IconButton,
  LivingLight,
  MoodOrb,
  NavayiScreen,
  Pill,
  QuickActionCard,
  RealmCard,
  SectionHeader,
  styles,
} from "@/components/navayi/ui";

export default function HomeScreen() {
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState(MOODS[0]);
  const moodRoutes: Record<string, "/sleep" | "/player" | "/explore" | "/voice"> = {
    "Sleep deeply": "/sleep",
    Unwind: "/player",
    Focus: "/explore",
    "Feel close": "/voice",
    Explore: "/explore",
  };
  const openHouseHotspot = (hotspot: HouseHotspot) => {
    const routes: Partial<Record<HouseHotspot, "/explore" | "/voice" | "/sleep" | "/vip" | "/memory">> = {
      courtyard: "/explore",
      window: "/explore",
      garden: "/explore",
      gramophone: "/voice",
      bed: "/sleep",
      chest: "/vip",
      library: "/memory",
    };
    const route = routes[hotspot];
    if (route) router.push(route);
  };

  return (
    <NavayiScreen>
      <View style={[styles.between, { marginBottom: 24 }]}> 
        <BrandMark />
        <IconButton icon="notifications-outline" label="Notifications" />
      </View>

      <Text style={styles.eyebrow}>SATURDAY, 28 NOVEMBER</Text>
      <Text style={[styles.title, { marginTop: 8, maxWidth: 310 }]}>Welcome home.</Text>
      <Text style={[styles.body, { marginTop: 9, maxWidth: 300 }]}>Walk through the courtyard. Every object opens a quiet moment.</Text>

      <View style={{ marginTop: 8, marginBottom: 6 }}>
        <MoonLogo />
      </View>

      <View style={{ marginTop: 20 }}>
        <CourtyardHouse />
      </View>
      <HouseScene onHotspot={openHouseHotspot} />

      <SectionHeader title="How are you arriving?" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 18 }}>
        {MOODS.map((mood) => <MoodOrb key={mood.label} mood={mood} selected={mood.label === selectedMood.label} onPress={() => setSelectedMood(mood)} />)}
      </ScrollView>
      <View style={homeStyles.quickGrid}>
        <QuickActionCard icon="moon-outline" title="Sleep" subtitle="Stories & timers" accent="lavender" onPress={() => router.push("/sleep")} />
        <QuickActionCard icon="mic-outline" title="Voice" subtitle="A private moment" accent="warm" onPress={() => router.push("/voice")} />
        <QuickActionCard icon="compass-outline" title="Explore" subtitle="Find a new realm" accent="teal" onPress={() => router.push("/explore")} />
      </View>
      <Pressable onPress={() => router.push(moodRoutes[selectedMood.label])} style={homeStyles.moodCta}>
        <Text style={homeStyles.moodCtaText}>{selectedMood.prompt}</Text>
        <Ionicons name="arrow-forward" size={16} color={COLORS.ink} />
      </Pressable>

      <SectionHeader title="Continue listening" action="See all" onAction={() => router.push("/player")} />
      <Pressable onPress={() => router.push("/player")} style={({ pressed }) => [homeStyles.continueCard, pressed && { opacity: 0.8 }]}> 
        <View style={homeStyles.continueArtwork}><LivingLight compact accent="lavender" progress={0.36} /></View>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Pill accent="lavender">SLEEP STORY</Pill>
          <Text style={homeStyles.continueTitle}>Moonlit Harbor</Text>
          <Text style={homeStyles.continueMeta}>Warm female narrator · 08:24 left</Text>
          <View style={homeStyles.progressTrack}><View style={[homeStyles.progressFill, { width: "38%" }]} /></View>
        </View>
        <IconButton icon="play" size={38} filled label="Resume listening" />
      </Pressable>

      <SectionHeader title="Tonight's realms" action="Explore" onAction={() => router.push("/explore")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
        {REALMS.slice(0, 3).map((realm) => <RealmCard key={realm.title} {...realm} onPress={() => router.push("/player")} />)}
      </ScrollView>

      <SectionHeader title="Made for your rhythm" />
      <View style={homeStyles.dailyCard}>
        <View style={styles.between}><View><Text style={styles.eyebrow}>DAILY NOTE</Text><Text style={homeStyles.dailyTitle}>A soft place to land</Text></View><Ionicons name="sparkles-outline" size={24} color={COLORS.gold} /></View>
        <Text style={[styles.body, { marginTop: 8 }]}>A 12-minute guided pause for the space between a long day and a quieter night.</Text>
        <View style={[styles.row, { marginTop: 16 }]}><Pill accent="warm">12 min</Pill><Text style={[styles.tiny, { marginLeft: 10 }]}>Recommended for you</Text></View>
      </View>
    </NavayiScreen>
  );
}

const homeStyles = StyleSheet.create({
  moodCta: { alignSelf: "flex-start", marginTop: 12, minHeight: 38, borderRadius: 14, paddingHorizontal: 13, backgroundColor: COLORS.lavender, flexDirection: "row", alignItems: "center" },
  moodCtaText: { color: COLORS.ink, fontSize: 12, fontWeight: "800", marginRight: 7 },
  continueCard: { minHeight: 96, borderRadius: 22, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 12, flexDirection: "row", alignItems: "center" },
  continueArtwork: { width: 73, height: 73, borderRadius: 20, backgroundColor: `${COLORS.lavender}18`, alignItems: "center", justifyContent: "center" },
  continueTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800", marginTop: 8 },
  continueMeta: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  progressTrack: { height: 4, borderRadius: 3, backgroundColor: COLORS.border, marginTop: 12, overflow: "hidden" },
  progressFill: { height: 4, borderRadius: 3, backgroundColor: COLORS.lavender },
  dailyCard: { borderRadius: 23, padding: 18, backgroundColor: `${COLORS.gold}10`, borderWidth: 1, borderColor: `${COLORS.gold}35` },
  dailyTitle: { color: COLORS.text, fontSize: 18, fontWeight: "800", marginTop: 5 },
  quickGrid: { flexDirection: "row", gap: 8, marginTop: 18 },
});
