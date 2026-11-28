import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { BackHeader, InfoBanner, LivingLight, NavayiScreen, Pill, PrimaryButton, styles } from "@/components/navayi/ui";

const THEMES = ["A familiar story", "Things left unsaid", "A calm check-in", "Remembering a place"];

export default function LivingMemoryScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [consent, setConsent] = useState(false);
  const [theme, setTheme] = useState(THEMES[0]);
  return (
    <NavayiScreen>
      <BackHeader title="Living Memory" subtitle="A private space for a familiar voice" />
      {step < 4 && <><View style={memoryStyles.stepper}>{[1, 2, 3].map((item) => <View key={item} style={[memoryStyles.step, item <= step && memoryStyles.stepActive]} />)}</View><Text style={memoryStyles.stepLabel}>STEP {step} OF 3</Text></>}
      {step === 1 && <>
        <View style={memoryStyles.intro}><View style={memoryStyles.heartOrb}><LivingLight accent="warm" compact /><Ionicons name="heart-outline" size={22} color={COLORS.ink} /></View><Text style={memoryStyles.title}>Some voices stay with us.</Text><Text style={[styles.body, { textAlign: "center", maxWidth: 280 }]}>Living Memory is a conceptual experience for a temporary, consent-led conversation shaped around a loved one’s voice.</Text></View>
        <InfoBanner icon="lock-closed-outline" title="Temporary processing only" body="Voice and conversation data are intended to be processed for this session and not stored permanently." accent="warm" />
        <Pressable onPress={() => setConsent((value) => !value)} style={memoryStyles.consentRow}><View style={[memoryStyles.check, consent && memoryStyles.checkActive]}>{consent && <Ionicons name="checkmark" size={14} color={COLORS.ink} />}</View><Text style={[styles.body, { flex: 1, marginLeft: 11 }]}>I understand this is a conceptual feature and I consent to continue with this private session flow.</Text></Pressable>
        <View style={{ marginTop: 18 }}><PrimaryButton title="Continue privately" icon="arrow-forward" onPress={() => consent && setStep(2)} accent={consent ? "warm" : "blue"} /></View>
      </>}
      {step === 2 && <>
        <Text style={memoryStyles.question}>Who would you like to feel close to?</Text><Text style={styles.body}>Choose a voice reference and an image for this session. Nothing here is permanently saved.</Text>
        <View style={memoryStyles.profilePicker}><View style={memoryStyles.photoPlaceholder}><Ionicons name="image-outline" size={27} color={COLORS.warm} /></View><View style={{ flex: 1, marginLeft: 14 }}><Text style={memoryStyles.pickerTitle}>A familiar person</Text><Text style={styles.tiny}>Voice reference · Photo reference</Text></View><Ionicons name="add-circle-outline" size={25} color={COLORS.warm} /></View>
        <View style={memoryStyles.portraitCard}><View style={memoryStyles.portraitRing}><Ionicons name="person-outline" size={22} color={COLORS.warm} /></View><View style={{ flex: 1, marginLeft: 12 }}><Pill accent="warm">TALKING PORTRAIT · CONCEPT</Pill><Text style={memoryStyles.pickerTitle}>Presence, not performance.</Text><Text style={styles.tiny}>A restrained avatar surface for this private conversation.</Text></View><Ionicons name="chevron-forward" size={18} color={COLORS.dim} /></View>
        <View style={memoryStyles.voiceChoice}><View style={memoryStyles.waveCircle}><Ionicons name="mic-outline" size={22} color={COLORS.lavender} /></View><View style={{ flex: 1, marginLeft: 13 }}><Text style={memoryStyles.pickerTitle}>Voice reference</Text><Text style={styles.tiny}>Choose a permitted voice sample</Text></View><Text style={{ color: COLORS.teal, fontSize: 11, fontWeight: "800" }}>READY</Text></View>
        <InfoBanner icon="shield-checkmark-outline" title="Consent stays visible." body="NAVAYI makes the permission and temporary nature of this experience visible at every step." accent="lavender" />
        <View style={{ marginTop: 20 }}><PrimaryButton title="Choose a conversation" icon="arrow-forward" onPress={() => setStep(3)} /></View>
      </>}
      {step === 3 && <>
        <Text style={memoryStyles.question}>What would feel right today?</Text><Text style={styles.body}>Choose a gentle theme. You can change direction during the session.</Text>
        <View style={{ marginTop: 21 }}>{THEMES.map((item) => <Pressable key={item} onPress={() => setTheme(item)} style={[memoryStyles.themeRow, theme === item && memoryStyles.themeActive]}><View style={[memoryStyles.themeDot, theme === item && { backgroundColor: COLORS.warm }]} /><Text style={[memoryStyles.themeText, theme === item && { color: COLORS.text }]}>{item}</Text>{theme === item && <Ionicons name="checkmark-circle" size={21} color={COLORS.warm} />}</Pressable>)}</View>
        <View style={memoryStyles.moodNote}><Pill accent="warm">YOUR SESSION</Pill><Text style={memoryStyles.noteTitle}>{theme}</Text><Text style={styles.body}>Warm, unhurried and held in a little light.</Text></View>
        <View style={{ marginTop: 20 }}><PrimaryButton title="Begin 10-minute session" icon="play" onPress={() => setStep(4)} accent="warm" /></View>
      </>}
      {step === 4 && <>
        <View style={memoryStyles.session}><Pill accent="warm" icon="heart-outline">LIVING MEMORY · 10 MIN</Pill><View style={memoryStyles.sessionLight}><LivingLight accent="warm" progress={0.18} /><Ionicons name="mic" size={24} color={COLORS.ink} /></View><Text style={memoryStyles.sessionTitle}>A familiar story</Text><Text style={[styles.body, { textAlign: "center" }]}>The room is quiet. Your conversation can begin when you are ready.</Text><View style={memoryStyles.sessionStatus}><View style={memoryStyles.liveDot} /><Text style={styles.tiny}>Temporary session active</Text></View></View>
        <InfoBanner icon="lock-closed-outline" title="Nothing is being kept after this session." body="This conceptual screen represents real-time processing and a gentle, private exit." accent="warm" />
        <View style={{ marginTop: 20 }}><PrimaryButton title="End session" icon="stop" onPress={() => router.back()} accent="blue" /></View>
      </>}
    </NavayiScreen>
  );
}

const memoryStyles = StyleSheet.create({
  stepper: { flexDirection: "row", gap: 6, marginTop: 2 },
  step: { flex: 1, height: 4, borderRadius: 4, backgroundColor: COLORS.border },
  stepActive: { backgroundColor: COLORS.warm },
  stepLabel: { color: COLORS.dim, fontSize: 10, letterSpacing: 1.4, fontWeight: "800", marginTop: 9 },
  intro: { alignItems: "center", marginTop: 31 },
  heartOrb: { width: 126, height: 126, borderRadius: 63, alignItems: "center", justifyContent: "center", backgroundColor: `${COLORS.warm}15`, position: "relative" },
  title: { color: COLORS.text, fontSize: 26, lineHeight: 31, fontWeight: "800", textAlign: "center", marginTop: 24, marginBottom: 8 },
  consentRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 20, paddingHorizontal: 2 },
  check: { width: 25, height: 25, borderRadius: 9, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center", marginTop: 1 },
  checkActive: { backgroundColor: COLORS.warm, borderColor: COLORS.warm },
  question: { color: COLORS.text, fontSize: 24, lineHeight: 30, fontWeight: "800", marginTop: 25, marginBottom: 8 },
  profilePicker: { minHeight: 84, borderRadius: 21, borderWidth: 1, borderColor: `${COLORS.warm}50`, backgroundColor: COLORS.surface, padding: 13, flexDirection: "row", alignItems: "center", marginTop: 22 },
  photoPlaceholder: { width: 56, height: 56, borderRadius: 18, backgroundColor: `${COLORS.warm}18`, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: `${COLORS.warm}45` },
  portraitCard: { minHeight: 78, borderRadius: 20, borderWidth: 1, borderColor: `${COLORS.warm}36`, backgroundColor: `${COLORS.warm}09`, padding: 12, flexDirection: "row", alignItems: "center", marginTop: 11 },
  portraitRing: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: `${COLORS.warm}65`, backgroundColor: `${COLORS.warm}18`, alignItems: "center", justifyContent: "center" },
  pickerTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginBottom: 4 },
  voiceChoice: { minHeight: 76, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 13, flexDirection: "row", alignItems: "center", marginTop: 11 },
  waveCircle: { width: 45, height: 45, borderRadius: 23, backgroundColor: `${COLORS.lavender}18`, alignItems: "center", justifyContent: "center" },
  themeRow: { minHeight: 62, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", marginBottom: 9 },
  themeActive: { borderColor: `${COLORS.warm}70`, backgroundColor: `${COLORS.warm}12` },
  themeDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.border, marginRight: 12 },
  themeText: { flex: 1, color: COLORS.muted, fontSize: 14, fontWeight: "700" },
  moodNote: { borderRadius: 21, borderWidth: 1, borderColor: `${COLORS.warm}45`, backgroundColor: `${COLORS.warm}0D`, padding: 17, marginTop: 11 },
  noteTitle: { color: COLORS.text, fontSize: 18, fontWeight: "800", marginTop: 15, marginBottom: 5 },
  session: { minHeight: 380, borderRadius: 29, borderWidth: 1, borderColor: `${COLORS.warm}55`, backgroundColor: `${COLORS.warm}0D`, padding: 19, alignItems: "center", marginTop: 18 },
  sessionLight: { width: 150, height: 150, borderRadius: 75, alignItems: "center", justifyContent: "center", backgroundColor: `${COLORS.warm}15`, marginTop: 34 },
  sessionTitle: { color: COLORS.text, fontSize: 24, fontWeight: "800", marginTop: 25, marginBottom: 7 },
  sessionStatus: { flexDirection: "row", alignItems: "center", marginTop: 19 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.teal, marginRight: 7 },
});
