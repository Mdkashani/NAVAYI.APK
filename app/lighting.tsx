import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { BackHeader, InfoBanner, LivingLight, NavayiScreen, Pill, SectionHeader, styles } from "@/components/navayi/ui";
import { LivingLightEngine } from "@/lib/living-light-engine";

export default function LivingLightScreen() {
  const state = useMemo(() => new LivingLightEngine("#42C6C3").getSnapshot(), []);
  return (
    <NavayiScreen>
      <BackHeader title="Living Light" subtitle="Stained glass that follows sound" />
      <View style={lightingStyles.preview}>
        <View style={lightingStyles.glassRow}>
          <View style={[lightingStyles.glass, { backgroundColor: "#42C6C3" }]} />
          <View style={[lightingStyles.glass, { backgroundColor: "#C98286" }]} />
          <View style={[lightingStyles.glass, { backgroundColor: "#D6B36A" }]} />
        </View>
        <LivingLight accent="teal" progress={0} />
        <Pill accent="teal">ENGINE READY · WAITING FOR AUDIO DATA</Pill>
      </View>
      <SectionHeader title="Signal status" />
      <View style={lightingStyles.status}>
        <Text style={lightingStyles.statusLabel}>Current state</Text><Text style={lightingStyles.statusValue}>Silent / base glass color</Text>
        <View style={lightingStyles.rule} />
        <Text style={lightingStyles.statusLabel}>Light intensity</Text><Text style={lightingStyles.statusValue}>{Math.round(state.intensity * 100)}%</Text>
        <View style={lightingStyles.rule} />
        <Text style={lightingStyles.statusLabel}>Microphone</Text><Text style={lightingStyles.statusValue}>Not requested</Text>
      </View>
      <InfoBanner icon="shield-checkmark-outline" title="No microphone permission is used." body="The light engine is ready, but live playback analysis is not yet connected. The production signal must come from content-side audio analysis, not microphone capture. This screen deliberately does not simulate a live signal." accent="teal" />
    </NavayiScreen>
  );
}

const lightingStyles = StyleSheet.create({
  preview: { minHeight: 245, borderRadius: 26, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center", gap: 18, padding: 18 },
  glassRow: { flexDirection: "row", gap: 12 },
  glass: { width: 52, height: 74, borderRadius: 12, opacity: 0.78, borderWidth: 1, borderColor: "#EFE5D244" },
  status: { borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 15 },
  statusLabel: { color: COLORS.muted, fontSize: 11 },
  statusValue: { color: COLORS.text, fontSize: 13, fontWeight: "800", marginTop: 4 },
  rule: { height: 1, backgroundColor: COLORS.border, marginVertical: 11 },
});
