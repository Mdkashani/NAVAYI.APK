import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AMBIENCES, COLORS, NARRATORS } from "@/constants/navayi";
import { addCreated } from "@/constants/navayi-state";
import { AmbientBackdrop, IconButton, InfoBanner, NavayiScreen, Pill, PrimaryButton, styles } from "@/components/navayi/ui";

const EXPERIENCE_TYPES = [
  { title: "Sleep story", subtitle: "A gentle story for the edge of sleep", icon: "moon-outline" as const, accent: "lavender" as const },
  { title: "Nature journey", subtitle: "A place built from wind, water and leaves", icon: "leaf-outline" as const, accent: "teal" as const },
  { title: "Personal memory", subtitle: "A private audio space shaped around a moment", icon: "heart-outline" as const, accent: "warm" as const },
  { title: "Guided pause", subtitle: "A short reset for your body and attention", icon: "sparkles-outline" as const, accent: "blue" as const },
];

export default function CreateScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState(EXPERIENCE_TYPES[0]);
  const [narrator, setNarrator] = useState(NARRATORS[0]);
  const [selectedAmbience, setSelectedAmbience] = useState<string[]>(["Rain"]);
  const [intensity, setIntensity] = useState(0.63);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const toggleAmbience = (name: string) => setSelectedAmbience((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  const handleCreate = () => {
    const title = experience.title === "Sleep story" ? "A Room Made of Rain" : experience.title;
    addCreated({ id: `${Date.now()}`, createdAt: "just now", title, subtitle: `${narrator.name} · ${narrator.detail}`, duration: "08:00", icon: experience.icon, accent: experience.accent, type: experience.title });
    router.push({ pathname: "/player", params: { title } });
  };

  return (
    <NavayiScreen>
      <View style={[styles.between, { marginBottom: 19 }]}><View><Text style={styles.eyebrow}>AI VOICE STUDIO</Text><Text style={[styles.title, { marginTop: 7 }]}>Make a space of your own.</Text></View><IconButton icon="help-circle-outline" label="Studio help" /></View>
      <View style={createStyles.stepper}>{[1, 2, 3, 4].map((item) => <View key={item} style={[createStyles.step, item <= step && createStyles.stepActive]} />)}</View>
      <Text style={createStyles.stepLabel}>STEP {step} OF 4</Text>

      {step === 1 && <>
        <Text style={createStyles.prompt}>What would you like to create?</Text>
        <Text style={styles.body}>Start with a feeling or a format. You can shape every detail next.</Text>
        <View style={{ marginTop: 21 }}>{EXPERIENCE_TYPES.map((item) => <Pressable key={item.title} onPress={() => setExperience(item)} style={({ pressed }) => [createStyles.choice, item.title === experience.title && createStyles.choiceSelected, pressed && { opacity: 0.75 }]}><View style={[createStyles.choiceIcon, { backgroundColor: `${COLORS[item.accent]}18` }]}><Ionicons name={item.icon} size={21} color={COLORS[item.accent]} /></View><View style={{ flex: 1, marginLeft: 12 }}><Text style={createStyles.choiceTitle}>{item.title}</Text><Text style={styles.tiny}>{item.subtitle}</Text></View>{item.title === experience.title ? <Ionicons name="checkmark-circle" size={22} color={COLORS.lavender} /> : <Ionicons name="ellipse-outline" size={21} color={COLORS.dim} />}</Pressable>)}</View>
      </>}

      {step === 2 && <>
        <Text style={createStyles.prompt}>Choose a voice.</Text>
        <Text style={styles.body}>Preview the feeling of a narrator before you invite them into your experience.</Text>
        <View style={{ marginTop: 21 }}>{NARRATORS.map((item) => <Pressable key={item.name} onPress={() => setNarrator(item)} style={({ pressed }) => [createStyles.voiceCard, item.name === narrator.name && createStyles.choiceSelected, pressed && { opacity: 0.75 }]}><View style={[createStyles.voiceAvatar, { backgroundColor: `${COLORS[item.accent]}1F` }]}><Ionicons name={item.icon} size={21} color={COLORS[item.accent]} /></View><View style={{ flex: 1, marginLeft: 12 }}><Text style={createStyles.choiceTitle}>{item.name}</Text><Text style={styles.tiny}>{item.detail}</Text></View><IconButton icon="play" size={36} label={`Preview ${item.name}`} onPress={() => setNarrator(item)} /></Pressable>)}</View>
        <InfoBanner icon="mic-outline" title="A voice is more than a setting." body="NAVAYI keeps this choice visible so the experience always feels intentional." accent="lavender" />
      </>}

      {step === 3 && <>
        <Text style={createStyles.prompt}>Build the atmosphere.</Text>
        <Text style={styles.body}>Choose the sounds that should hold the voice. You can tune them later in the player.</Text>
        <AmbientBackdrop accent="teal" secondary="blue" style={createStyles.atmosphere}>
          <View style={styles.between}><View><Pill accent="teal">YOUR MIX</Pill><Text style={createStyles.atmosphereTitle}>{selectedAmbience.length ? selectedAmbience.join(" + ") : "Voice only"}</Text></View><Ionicons name="options-outline" size={23} color={COLORS.teal} /></View>
          <Pressable onPress={() => setIntensity((value) => value > 0.8 ? 0.25 : value + 0.18)} style={createStyles.fakeSlider}><View style={[createStyles.fakeSliderFill, { width: `${intensity * 100}%` }]} /></Pressable><View style={styles.between}><Text style={styles.tiny}>Soft</Text><Text style={styles.tiny}>{Math.round(intensity * 100)}% present</Text></View>
        </AmbientBackdrop>
        <View style={createStyles.ambienceGrid}>{AMBIENCES.map((item) => <Pressable key={item.name} onPress={() => toggleAmbience(item.name)} style={[createStyles.ambienceChip, selectedAmbience.includes(item.name) && { borderColor: COLORS[item.accent], backgroundColor: `${COLORS[item.accent]}16` }]}><Ionicons name={item.icon} size={19} color={selectedAmbience.includes(item.name) ? COLORS[item.accent] : COLORS.muted} /><Text style={[createStyles.ambienceText, selectedAmbience.includes(item.name) && { color: COLORS.text }]}>{item.name}</Text>{selectedAmbience.includes(item.name) && <Ionicons name="checkmark" size={15} color={COLORS[item.accent]} />}</Pressable>)}</View>
      </>}

      {step === 4 && <>
        <Text style={createStyles.prompt}>Your space is ready.</Text>
        <Text style={styles.body}>Take one last look before NAVAYI shapes the first version of your experience.</Text>
        <View style={createStyles.previewCard}><View style={styles.between}><Pill accent={experience.accent}>PREVIEW</Pill><Text style={styles.tiny}>{previewPlaying ? "Playing sample" : "01:00 sample"}</Text></View><Text style={createStyles.previewTitle}>{experience.title}</Text><Text style={styles.body}>with {narrator.name} · {selectedAmbience.length ? selectedAmbience.join(" + ") : "voice only"}</Text><Pressable onPress={() => setPreviewPlaying((value) => !value)} style={[createStyles.previewLight, previewPlaying && { backgroundColor: COLORS.teal }]}><Ionicons name={previewPlaying ? "pause" : "play"} size={24} color={COLORS.ink} /></Pressable></View>
        <InfoBanner icon="sparkles-outline" title="This is a concept preview." body="The final experience will be created by NAVAYI’s audio engine when this feature is connected." accent="gold" />
      </>}

      <View style={[styles.row, { marginTop: 25 }]}>
        {step > 1 && <View style={{ flex: 1, marginRight: 10 }}><PrimaryButton title="Back" onPress={() => setStep((value) => value - 1)} accent="blue" /></View>}
        <View style={{ flex: 2 }}><PrimaryButton title={step === 4 ? "Create my experience" : "Continue"} icon={step === 4 ? "sparkles-outline" : "arrow-forward"} onPress={() => step === 4 ? handleCreate() : setStep((value) => value + 1)} /></View>
      </View>
    </NavayiScreen>
  );
}

const createStyles = StyleSheet.create({
  stepper: { flexDirection: "row", gap: 6, marginTop: 10 },
  step: { flex: 1, height: 4, borderRadius: 4, backgroundColor: COLORS.border },
  stepActive: { backgroundColor: COLORS.lavender },
  stepLabel: { color: COLORS.dim, fontSize: 10, letterSpacing: 1.4, fontWeight: "800", marginTop: 9 },
  prompt: { color: COLORS.text, fontSize: 23, lineHeight: 29, fontWeight: "800", marginTop: 23, marginBottom: 8, letterSpacing: -0.3 },
  choice: { minHeight: 78, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 12, flexDirection: "row", alignItems: "center", marginBottom: 10 },
  choiceSelected: { borderColor: `${COLORS.lavender}85`, backgroundColor: `${COLORS.lavender}10` },
  choiceIcon: { width: 46, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  choiceTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginBottom: 4 },
  voiceCard: { minHeight: 78, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 12, flexDirection: "row", alignItems: "center", marginBottom: 10 },
  voiceAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  atmosphere: { minHeight: 122, borderRadius: 23, marginTop: 21, borderWidth: 1, borderColor: `${COLORS.teal}45`, backgroundColor: COLORS.surface, padding: 17 },
  atmosphereTitle: { color: COLORS.text, fontSize: 20, fontWeight: "800", marginTop: 12 },
  fakeSlider: { height: 6, borderRadius: 5, backgroundColor: COLORS.border, marginTop: 23, overflow: "hidden" },
  fakeSliderFill: { height: 6, backgroundColor: COLORS.teal, borderRadius: 5 },
  ambienceGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 17 },
  ambienceChip: { width: "48%", minHeight: 60, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, paddingHorizontal: 12, flexDirection: "row", alignItems: "center" },
  ambienceText: { color: COLORS.muted, fontSize: 13, fontWeight: "700", flex: 1, marginLeft: 9 },
  previewCard: { minHeight: 278, borderRadius: 26, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: `${COLORS.lavender}52`, padding: 19, marginTop: 22, overflow: "hidden" },
  previewTitle: { color: COLORS.text, fontSize: 25, lineHeight: 30, fontWeight: "800", marginTop: 23 },
  previewLight: { width: 86, height: 86, borderRadius: 43, backgroundColor: COLORS.lavender, alignItems: "center", justifyContent: "center", alignSelf: "center", marginTop: 27, shadowColor: COLORS.lavender, shadowOpacity: 0.75, shadowRadius: 25, elevation: 8 },
});
