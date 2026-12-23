import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { BackHeader, InfoBanner, LivingLight, NavayiScreen, Pill, SectionHeader, styles } from "@/components/navayi/ui";
import { LivingLightEngine } from "@/lib/living-light-engine";
import { usePlayerState } from "@/lib/player-store";

export default function LivingLightScreen() {
  const state = useMemo(() => new LivingLightEngine("#42C6C3").getSnapshot(), []);
  const player = usePlayerState();
  const hasAnalysis = Boolean(player.current?.analysisTimeline?.length);
  const signalStatus = !hasAnalysis ? "WAITING FOR AUDIO DATA" : player.playing ? "PLAYBACK ANALYSIS CONNECTED" : "ANALYSIS READY · PLAYBACK PAUSED";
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
        <Pill accent="teal">{signalStatus}</Pill>
      </View>
      <SectionHeader title="Signal status" />
      <View style={lightingStyles.status}>
        <Text style={lightingStyles.statusLabel}>Current state</Text><Text style={lightingStyles.statusValue}>{!hasAnalysis ? "No analysis timeline on this track" : player.playing ? "Timeline is driving the house glass" : "Timeline loaded; light is calm while paused"}</Text>
        <View style={lightingStyles.rule} />
        <Text style={lightingStyles.statusLabel}>Light intensity</Text><Text style={lightingStyles.statusValue}>{Math.round(state.intensity * 100)}% base (silence)</Text>
        <View style={lightingStyles.rule} />
        <Text style={lightingStyles.statusLabel}>Microphone</Text><Text style={lightingStyles.statusValue}>Not requested</Text>
      </View>
      <InfoBanner icon="shield-checkmark-outline" title="No microphone permission is used." body={hasAnalysis ? "This track contains precomputed analysis. During playback, the courtyard renderer maps its energy and frequency bands to stained glass, window light spill and the pool. No microphone is used." : "The light engine is ready, but this track has no precomputed analysis timeline yet. The content pipeline must attach one before publishing. No microphone permission is requested and no live signal is simulated."} accent="teal" />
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
