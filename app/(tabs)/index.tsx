import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { COLORS, REALMS } from "@/constants/navayi";
import { CourtyardHouse } from "@/components/navayi/courtyard-house";
import { MoonLogo } from "@/components/navayi/moon-logo";
import {
  BrandMark,
  IconButton,
  LivingLight,
  MiniPlayer,
  NavayiScreen,
  Pill,
  RealmCard,
  SectionHeader,
  styles,
} from "@/components/navayi/ui";

export default function HomeScreen() {
  const router = useRouter();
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

      <MiniPlayer />
    </NavayiScreen>
  );
}

const homeStyles = StyleSheet.create({
  hero: { minHeight: 218, borderRadius: 28, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 20, marginTop: 24 },
  heroTitle: { color: COLORS.text, fontSize: 22, lineHeight: 27, fontWeight: "800", marginTop: 17, maxWidth: 210, letterSpacing: -0.3 },
  heroBody: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 8, maxWidth: 190 },
  heroCta: { alignSelf: "flex-start", marginTop: 18, minHeight: 38, borderRadius: 14, paddingHorizontal: 13, backgroundColor: COLORS.lavender, flexDirection: "row", alignItems: "center" },
  heroCtaText: { color: COLORS.ink, fontSize: 12, fontWeight: "800", marginRight: 7 },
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
