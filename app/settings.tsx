import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { BackHeader, InfoBanner, NavayiScreen, SectionHeader, ToggleRow, styles } from "@/components/navayi/ui";
import { getBackendModeOverride, setBackendModeOverride } from "@/lib/backend";
import type { BackendMode } from "@/lib/backend";

export default function SettingsScreen() {
  const [autoplay, setAutoplay] = useState(true);
  const [haptics, setHaptics] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [privateMode, setPrivateMode] = useState(true);
  const [interfaceLanguage, setInterfaceLanguage] = useState("English");
  const [conversationLanguage, setConversationLanguage] = useState("Persian");
  const [backendOverride, setBackendOverride] = useState<BackendMode | null>(null);

  useEffect(() => {
    getBackendModeOverride().then(setBackendOverride).catch(() => setBackendOverride(null));
  }, []);

  const updateBackendOverride = (mode: BackendMode | null) => {
    setBackendOverride(mode);
    setBackendModeOverride(mode).catch(() => undefined);
  };

  return (
    <NavayiScreen>
      <BackHeader title="Settings" subtitle="Make NAVAYI feel more like you" />
      <SectionHeader title="Language" />
      <View style={settingsStyles.card}><LanguageRow label="Interface language" value={interfaceLanguage} onPress={() => setInterfaceLanguage(interfaceLanguage === "English" ? "فارسی" : "English")} /><LanguageRow label="Conversation language" value={conversationLanguage} onPress={() => setConversationLanguage(conversationLanguage === "Persian" ? "English" : "Persian")} /></View>
      <Text style={settingsStyles.helper}>These settings are independent, so the app can speak one language while a voice experience speaks another.</Text>
      <SectionHeader title="Connection" />
      <View style={settingsStyles.card}>
        <Text style={settingsStyles.connectionTitle}>Backend route</Text>
        <Text style={settingsStyles.connectionHelper}>Choose which secure service NAVAYI uses for your account. System follows the app language and defaults to Supabase for global users.</Text>
        <View style={settingsStyles.modeRow}>
          {([
            [null, "System"],
            ["global", "Global"],
            ["regional", "Regional"],
          ] as const).map(([mode, label]) => (
            <Pressable key={label} onPress={() => updateBackendOverride(mode)} style={[settingsStyles.modePill, backendOverride === mode && settingsStyles.modePillActive]}>
              <Text style={[settingsStyles.modeText, backendOverride === mode && settingsStyles.modeTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={settingsStyles.savedHint}>{backendOverride ? `${backendOverride === "global" ? "Global" : "Regional"} route saved on this device.` : "System route selected."}</Text>
      </View>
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
  connectionTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginTop: 4 },
  connectionHelper: { color: COLORS.dim, fontSize: 11, lineHeight: 16, marginTop: 6 },
  modeRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  modePill: { flex: 1, alignItems: "center", borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, paddingVertical: 10 },
  modePillActive: { backgroundColor: COLORS.lavender, borderColor: COLORS.lavender },
  modeText: { color: COLORS.dim, fontSize: 12, fontWeight: "800" },
  modeTextActive: { color: COLORS.ink },
  savedHint: { color: COLORS.dim, fontSize: 10, marginTop: 10, marginBottom: 12 },
  footer: { alignItems: "center", paddingVertical: 32 },
});
