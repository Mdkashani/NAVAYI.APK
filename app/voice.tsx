import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS, NARRATORS } from "@/constants/navayi";
import { AmbientBackdrop, BackHeader, IconButton, InfoBanner, LivingLight, NavayiScreen, Pill, PrimaryButton, styles } from "@/components/navayi/ui";

export default function VoiceExperienceScreen() {
  const router = useRouter();
  const [voice, setVoice] = useState(NARRATORS[0]);
  const [listening, setListening] = useState(false);
  return (
    <NavayiScreen>
      <BackHeader title="Voice experience" subtitle="A more human way to listen" right={<IconButton icon="information-circle-outline" label="About voice experience" />} />
      <AmbientBackdrop accent="warm" secondary="lavender" style={voiceStyles.hero} intensity={1.25}>
        <View style={styles.between}><Pill accent="warm" icon="mic-outline">VOICE EXPERIENCE</Pill><Text style={styles.tiny}>Concept preview</Text></View>
        <View style={voiceStyles.voiceOrb}><LivingLight accent="warm" progress={0.18} /><Ionicons name={listening ? "mic" : "mic-outline"} size={25} color={COLORS.ink} /></View>
        <Text style={voiceStyles.heroTitle}>{listening ? "I’m listening." : "A voice that meets you there."}</Text>
        <Text style={[styles.body, { textAlign: "center", maxWidth: 270, alignSelf: "center" }]}>Choose a companion voice for a calm check-in, a story or a conversation about what is on your mind.</Text>
        <View style={[styles.row, { justifyContent: "center", marginTop: 17 }]}><View style={voiceStyles.liveDot} /><Text style={styles.tiny}>{listening ? "Listening for your next thought" : "Tap to begin a private moment"}</Text></View>
      </AmbientBackdrop>
      <View style={{ marginTop: 18 }}><PrimaryButton title={listening ? "End conversation" : "Start a conversation"} icon={listening ? "stop" : "mic"} onPress={() => setListening((value) => !value)} accent={listening ? "warm" : "lavender"} /></View>

      <View style={[styles.between, { marginTop: 27, marginBottom: 12 }]}><Text style={styles.sectionTitle}>Choose a voice</Text><Text style={{ color: COLORS.lavender, fontSize: 13, fontWeight: "700" }}>Preview all</Text></View>
      <View style={voiceStyles.voiceRow}>{NARRATORS.slice(0, 3).map((item) => <Pressable key={item.name} onPress={() => setVoice(item)} style={[voiceStyles.voiceChip, voice.name === item.name && voiceStyles.voiceChipActive]}><View style={[voiceStyles.avatar, { backgroundColor: `${COLORS[item.accent]}1F` }]}><Ionicons name={item.icon} size={17} color={COLORS[item.accent]} /></View><Text style={[voiceStyles.voiceName, voice.name === item.name && { color: COLORS.text }]}>{item.name}</Text></Pressable>)}</View>

      <Pressable onPress={() => router.push("/memory")} style={({ pressed }) => [voiceStyles.memoryCard, pressed && { opacity: 0.78 }]}> <View style={styles.between}><Pill accent="warm" icon="heart-outline">LIVING MEMORY</Pill><Ionicons name="arrow-forward" size={18} color={COLORS.warm} /></View><Text style={voiceStyles.memoryTitle}>Keep a familiar voice close.</Text><Text style={styles.body}>A conceptual, consent-led space for temporary conversations shaped around a loved one’s voice.</Text></Pressable>
      <InfoBanner icon="lock-closed-outline" title="Private by design" body="Voice and conversation data are intended to be processed temporarily for the session, not stored permanently." accent="warm" />
    </NavayiScreen>
  );
}

const voiceStyles = StyleSheet.create({
  hero: { minHeight: 334, borderRadius: 29, borderWidth: 1, borderColor: `${COLORS.warm}48`, backgroundColor: COLORS.surface, padding: 19, marginTop: 3 },
  voiceOrb: { width: 132, height: 132, borderRadius: 66, alignSelf: "center", alignItems: "center", justifyContent: "center", marginTop: 30, backgroundColor: `${COLORS.warm}15` },
  heroTitle: { color: COLORS.text, fontSize: 24, lineHeight: 30, fontWeight: "800", textAlign: "center", marginTop: 22 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.teal, marginRight: 7 },
  voiceRow: { flexDirection: "row", gap: 9 },
  voiceChip: { flex: 1, minHeight: 74, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 10, alignItems: "center", justifyContent: "center" },
  voiceChipActive: { borderColor: `${COLORS.lavender}80`, backgroundColor: `${COLORS.lavender}0F` },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  voiceName: { color: COLORS.muted, fontSize: 12, fontWeight: "800" },
  memoryCard: { borderRadius: 23, borderWidth: 1, borderColor: `${COLORS.warm}4D`, backgroundColor: `${COLORS.warm}0D`, padding: 18, marginTop: 18 },
  memoryTitle: { color: COLORS.text, fontSize: 20, lineHeight: 26, fontWeight: "800", marginTop: 17, marginBottom: 7 },
});
