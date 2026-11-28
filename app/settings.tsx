import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { BackHeader, InfoBanner, NavayiScreen, SectionHeader, ToggleRow, styles } from "@/components/navayi/ui";

export default function SettingsScreen() {
  const [autoplay, setAutoplay] = useState(true);
  const [haptics, setHaptics] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [privateMode, setPrivateMode] = useState(true);
  const [interfaceLanguage, setInterfaceLanguage] = useState("English");
  const [conversationLanguage, setConversationLanguage] = useState("Persian");
  return (
    <NavayiScreen>
      <BackHeader title="Settings" subtitle="Make NAVAYI feel more like you" />
      <SectionHeader title="Language" />
      <View style={settingsStyles.card}><LanguageRow label="Interface language" value={interfaceLanguage} onPress={() => setInterfaceLanguage(interfaceLanguage === "English" ? "فارسی" : "English")} /><LanguageRow label="Conversation language" value={conversationLanguage} onPress={() => setConversationLanguage(conversationLanguage === "Persian" ? "English" : "Persian")} /></View>
      <Text style={settingsStyles.helper}>These settings are independent, so the app can speak one language while a voice experience speaks another.</Text>
      <SectionHeader title="Audio & interaction" />
      <View style={settingsStyles.card}><ToggleRow icon="play-circle-outline" title="Continue where I left off" subtitle="Resume the last realm from Home" value={autoplay} onValueChange={setAutoplay} /><ToggleRow icon="phone-portrait-outline" title="Haptic feedback" subtitle="A softer response when you tap" value={haptics} onValueChange={setHaptics} /><ToggleRow icon="notifications-outline" title="Gentle notifications" subtitle="New realms and listening reminders" value={notifications} onValueChange={setNotifications} /></View>
      <SectionHeader title="Privacy" />
      <View style={settingsStyles.card}><ToggleRow icon="lock-closed-outline" title="Private processing mode" subtitle="Keep conceptual voice sessions temporary" value={privateMode} onValueChange={setPrivateMode} /></View>
      <InfoBanner icon="shield-checkmark-outline" title="Your controls stay close." body="NAVAYI is designed to make consent, language and temporary processing understandable before a voice experience begins." accent="lavender" />
      <View style={settingsStyles.footer}><Text style={styles.tiny}>NAVAYI · Living Audio Universe</Text><Text style={styles.tiny}>Prototype experience · v0.1</Text></View>
    </NavayiScreen>
  );
}

function LanguageRow({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [settingsStyles.languageRow, pressed && { opacity: 0.7 }]}><View style={{ flex: 1 }}><Text style={settingsStyles.languageLabel}>{label}</Text><Text style={styles.tiny}>Tap to switch preview language</Text></View><Text style={settingsStyles.languageValue}>{value}</Text></Pressable>;
}

const settingsStyles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, paddingHorizontal: 14 },
  languageRow: { minHeight: 70, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border },
  languageLabel: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginBottom: 4 },
  languageValue: { color: COLORS.lavender, fontSize: 13, fontWeight: "800" },
  helper: { color: COLORS.dim, fontSize: 11, lineHeight: 16, marginTop: 10, paddingHorizontal: 4 },
  footer: { alignItems: "center", paddingVertical: 32 },
});
