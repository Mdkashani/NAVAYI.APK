import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AUDIO_ITEMS, COLORS, MOODS } from "@/constants/navayi";
import {
  AmbientBackdrop,
  AudioRow,
  BackHeader,
  BrandMark,
  InfoBanner,
  LivingLight,
  MiniPlayer,
  MoodOrb,
  NavayiScreen,
  OutlineButton,
  Pill,
  PrimaryButton,
  ProgressBar,
  QuickActionCard,
  RealmCard,
  ToggleRow,
  Waveform,
  styles,
} from "@/components/navayi";

export default function ThemeLabScreen() {
  const [selectedMood, setSelectedMood] = useState(MOODS[0]);
  const [playing, setPlaying] = useState(true);
  const [ambientOn, setAmbientOn] = useState(true);

  return (
    <NavayiScreen>
      <BackHeader title="NAVAYI UI Kit" subtitle="Live component contracts" />

      <View style={labStyles.brandRow}>
        <BrandMark />
        <Pill accent="gold" icon="code-slash-outline">DEV PREVIEW</Pill>
      </View>
      <Text style={[styles.title, { marginTop: 18 }]}>A living language for quiet moments.</Text>
      <Text style={[styles.body, { marginTop: 9 }]}>This route renders the same primitives used by Home, Player, Sleep, Create and Library.</Text>

      <Text style={[styles.eyebrow, labStyles.sectionEyebrow]}>ATMOSPHERE</Text>
      <AmbientBackdrop accent={selectedMood.accent} secondary="blue" intensity={1.25} style={labStyles.atmosphereCard}>
        <View style={styles.between}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Pill accent={selectedMood.accent} icon={selectedMood.icon}>{selectedMood.label}</Pill>
            <Text style={labStyles.heroTitle}>{selectedMood.prompt}</Text>
            <Text style={styles.body}>Living Light communicates presence and progress without visual noise.</Text>
          </View>
          <LivingLight accent={selectedMood.accent} progress={0.42} />
        </View>
        <ProgressBar progress={0.42} color={COLORS[selectedMood.accent]} />
      </AmbientBackdrop>

      <Text style={[styles.eyebrow, labStyles.sectionEyebrow]}>MOOD INPUT</Text>
      <View style={labStyles.moodRail}>
        {MOODS.map((mood) => (
          <MoodOrb key={mood.label} mood={mood} selected={mood.label === selectedMood.label} onPress={() => setSelectedMood(mood)} />
        ))}
      </View>

      <Text style={[styles.eyebrow, labStyles.sectionEyebrow]}>ACTIONS</Text>
      <View style={labStyles.buttonRow}>
        <PrimaryButton title="Primary CTA" icon="arrow-forward" full={false} onPress={() => setPlaying((value) => !value)} />
        <OutlineButton title="Secondary" icon="options-outline" onPress={() => setAmbientOn((value) => !value)} />
      </View>
      <View style={labStyles.quickGrid}>
        <QuickActionCard icon="moon-outline" title="Sleep" subtitle="Stories & timers" accent="lavender" onPress={() => setSelectedMood(MOODS[0])} />
        <QuickActionCard icon="mic-outline" title="Voice" subtitle="Private moment" accent="warm" onPress={() => setSelectedMood(MOODS[3])} />
        <QuickActionCard icon="sparkles-outline" title="Discover" subtitle="New realms" accent="gold" onPress={() => setSelectedMood(MOODS[4])} />
      </View>

      <Text style={[styles.eyebrow, labStyles.sectionEyebrow]}>CONTENT ROWS</Text>
      <RealmCard title="Moonlit Harbor" subtitle="A warm story carried by slow ocean light." meta="8 min · Story" accent="lavender" icon="moon-outline" wide onPress={() => setPlaying(true)} />
      <AudioRow item={AUDIO_ITEMS[0]} playing={playing} onPress={() => setPlaying((value) => !value)} />
      <AudioRow item={AUDIO_ITEMS[1]} onPress={() => setPlaying(true)} />
      <Waveform active={playing ? 11 : 5} color={COLORS[selectedMood.accent]} />

      <Text style={[styles.eyebrow, labStyles.sectionEyebrow]}>STATE & PRIVACY</Text>
      <ToggleRow icon="water-outline" title="Ambient layer" subtitle={ambientOn ? "Rain is softly present" : "Voice only"} value={ambientOn} onValueChange={setAmbientOn} />
      <InfoBanner icon="shield-checkmark-outline" accent="teal" title="Prototype boundary" body="Voice generation and memory processing are represented as product surfaces; no permanent recording is implied here." />

      <Text style={[styles.eyebrow, labStyles.sectionEyebrow]}>PLAYER CONTEXT</Text>
      <MiniPlayer title="Preview audio" subtitle="Visual test only · no playback" playing={playing} onPlayingChange={setPlaying} />
    </NavayiScreen>
  );
}

const labStyles = StyleSheet.create({
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionEyebrow: { marginTop: 30, marginBottom: 12 },
  atmosphereCard: { borderRadius: 28, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 20, marginTop: 18, gap: 18 },
  heroTitle: { color: COLORS.text, fontSize: 20, lineHeight: 25, fontWeight: "800", marginTop: 15, marginBottom: 8 },
  moodRail: { flexDirection: "row", justifyContent: "space-between" },
  buttonRow: { flexDirection: "row", gap: 10 },
  quickGrid: { flexDirection: "row", gap: 8, marginTop: 12 },
});
