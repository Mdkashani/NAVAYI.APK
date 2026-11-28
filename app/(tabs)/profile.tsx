import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { IconButton, MiniPlayer, NavayiScreen, Pill, SectionHeader, styles } from "@/components/navayi/ui";

const PROFILE_ROWS = [
  { title: "Personalization", subtitle: "Your moods, recommendations and rhythm", icon: "sparkles-outline" as const, route: "/settings" as const },
  { title: "Languages", subtitle: "Interface: English  ·  Conversation: Persian", icon: "language-outline" as const, route: "/settings" as const },
  { title: "Audio preferences", subtitle: "Voice, volume, downloads and sleep timer", icon: "options-outline" as const, route: "/settings" as const },
  { title: "Privacy & consent", subtitle: "Temporary processing and permissions", icon: "shield-checkmark-outline" as const, route: "/settings" as const },
  { title: "Notifications", subtitle: "Gentle reminders and new realms", icon: "notifications-outline" as const, route: "/settings" as const },
];

export default function ProfileScreen() {
  const router = useRouter();
  return (
    <NavayiScreen>
      <View style={styles.between}><View><Text style={styles.eyebrow}>YOUR SPACE</Text><Text style={[styles.title, { marginTop: 7 }]}>Stay close to what matters.</Text></View><IconButton icon="settings-outline" label="Settings" onPress={() => router.push("/settings")} /></View>
      <View style={profileStyles.profileCard}><View style={profileStyles.avatar}><Text style={profileStyles.avatarText}>M</Text><View style={profileStyles.statusDot} /></View><View style={{ flex: 1, marginLeft: 14 }}><Text style={profileStyles.name}>Mostafa</Text><Text style={styles.body}>A quiet listener since November</Text><View style={[styles.row, { marginTop: 10 }]}><Pill accent="lavender">FREE MEMBER</Pill><Text style={[styles.tiny, { marginLeft: 9 }]}>12 realms explored</Text></View></View><Ionicons name="chevron-forward" size={18} color={COLORS.muted} /></View>
      <Pressable onPress={() => router.push("/vip")} style={({ pressed }) => [profileStyles.vipCard, pressed && { opacity: 0.8 }]}> <View style={styles.between}><Pill accent="gold" icon="sparkles-outline">NAVAYI VIP</Pill><Ionicons name="arrow-forward" size={20} color={COLORS.gold} /></View><Text style={profileStyles.vipTitle}>More depth for your inner world.</Text><Text style={styles.body}>Premium sleep worlds, advanced creation and more intimate voice experiences.</Text><Text style={profileStyles.vipLink}>Explore membership benefits <Ionicons name="arrow-forward" size={14} color={COLORS.gold} /></Text></Pressable>
      <SectionHeader title="Preferences & account" />
      <View style={profileStyles.settingsCard}>{PROFILE_ROWS.map((row) => <Pressable key={row.title} onPress={() => router.push(row.route)} style={({ pressed }) => [profileStyles.settingRow, pressed && { opacity: 0.7 }]}><View style={profileStyles.settingIcon}><Ionicons name={row.icon} size={19} color={COLORS.lavender} /></View><View style={{ flex: 1, marginHorizontal: 12 }}><Text style={profileStyles.settingTitle}>{row.title}</Text><Text style={styles.tiny}>{row.subtitle}</Text></View><Ionicons name="chevron-forward" size={17} color={COLORS.dim} /></Pressable>)}</View>
      <MiniPlayer />
    </NavayiScreen>
  );
}

const profileStyles = StyleSheet.create({
  profileCard: { flexDirection: "row", alignItems: "center", borderRadius: 23, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 15, marginTop: 23 },
  avatar: { width: 58, height: 58, borderRadius: 20, backgroundColor: `${COLORS.lavender}22`, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: `${COLORS.lavender}70`, position: "relative" },
  avatarText: { color: COLORS.lavender, fontSize: 24, fontWeight: "800" },
  statusDot: { position: "absolute", right: -2, bottom: -2, width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.teal, borderWidth: 3, borderColor: COLORS.surface },
  name: { color: COLORS.text, fontSize: 18, fontWeight: "800", marginBottom: 3 },
  vipCard: { borderRadius: 24, borderWidth: 1, borderColor: `${COLORS.gold}55`, backgroundColor: `${COLORS.gold}0D`, padding: 18, marginTop: 15 },
  vipTitle: { color: COLORS.text, fontSize: 21, lineHeight: 26, fontWeight: "800", marginTop: 17, marginBottom: 7, maxWidth: 260 },
  vipLink: { color: COLORS.gold, fontSize: 13, fontWeight: "800", marginTop: 18 },
  settingsCard: { borderRadius: 22, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14 },
  settingRow: { minHeight: 75, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border },
  settingIcon: { width: 38, height: 38, borderRadius: 14, backgroundColor: `${COLORS.lavender}14`, alignItems: "center", justifyContent: "center" },
  settingTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginBottom: 4 },
});
