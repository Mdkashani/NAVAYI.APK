import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { COLORS, VIP_FEATURES } from "@/constants/navayi";
import { AmbientBackdrop, BackHeader, InfoBanner, NavayiScreen, Pill, PrimaryButton, styles } from "@/components/navayi/ui";

export default function VipScreen() {
  const router = useRouter();
  return (
    <NavayiScreen>
      <BackHeader title="NAVAYI VIP" subtitle="More depth for your inner world" />
      <AmbientBackdrop accent="gold" secondary="warm" style={vipStyles.hero} intensity={1.2}>
        <Pill accent="gold" icon="sparkles-outline">A QUIETER KIND OF PREMIUM</Pill>
        <Text style={vipStyles.heroTitle}>Make more room for feeling.</Text>
        <Text style={styles.body}>VIP is where NAVAYI becomes more personal: richer sleep worlds, deeper creation and more room for voice.</Text>
        <View style={vipStyles.heroOrb}><Ionicons name="sparkles-outline" size={25} color={COLORS.ink} /></View>
      </AmbientBackdrop>
      <Text style={[styles.sectionTitle, { marginTop: 26 }]}>What opens up</Text>
      {VIP_FEATURES.map((feature) => <View key={feature.title} style={vipStyles.featureRow}><View style={vipStyles.featureIcon}><Ionicons name={feature.icon} size={20} color={COLORS.gold} /></View><View style={{ flex: 1, marginLeft: 13 }}><Text style={vipStyles.featureTitle}>{feature.title}</Text><Text style={styles.tiny}>{feature.subtitle}</Text></View><Ionicons name="checkmark-circle" size={20} color={COLORS.gold} /></View>)}
      <InfoBanner icon="information-circle-outline" title="Commercial terms are not set yet." body="This prototype intentionally shows capability placements without inventing prices, limits or final subscription terms." accent="gold" />
      <View style={{ marginTop: 20 }}><PrimaryButton title="Keep exploring NAVAYI" icon="arrow-forward" onPress={() => router.back()} accent="gold" /></View>
    </NavayiScreen>
  );
}

const vipStyles = StyleSheet.create({
  hero: { minHeight: 280, borderRadius: 28, borderWidth: 1, borderColor: `${COLORS.gold}50`, backgroundColor: `${COLORS.gold}0D`, padding: 19, marginTop: 3 },
  heroTitle: { color: COLORS.text, fontSize: 28, lineHeight: 34, fontWeight: "800", marginTop: 22, marginBottom: 8, maxWidth: 280, letterSpacing: -0.5 },
  heroOrb: { width: 76, height: 76, borderRadius: 38, backgroundColor: COLORS.gold, alignItems: "center", justifyContent: "center", alignSelf: "flex-end", marginTop: 12, shadowColor: COLORS.gold, shadowOpacity: 0.55, shadowRadius: 19, elevation: 7 },
  featureRow: { minHeight: 76, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border },
  featureIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: `${COLORS.gold}18`, alignItems: "center", justifyContent: "center" },
  featureTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", marginBottom: 4 },
});
