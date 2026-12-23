import { StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { BackHeader, InfoBanner, NavayiScreen, Pill } from "@/components/navayi/ui";

export default function MemoriesAlbumScreen() {
  return (
    <NavayiScreen>
      <BackHeader title="Live Memories Album" subtitle="A private album, separate from Living Memory" />
      <View style={albumStyles.empty}>
        <Text style={albumStyles.icon}>✦</Text>
        <Pill accent="teal">PRIVATE ALBUM</Pill>
        <Text style={albumStyles.title}>Your album is waiting</Text>
        <Text style={albumStyles.body}>Photos and voice memories will appear here only after you choose and add them. Nothing is imported automatically.</Text>
      </View>
      <InfoBanner icon="shield-checkmark-outline" title="Consent before creation" body="The album requires explicit photo and voice consent, private storage, AI disclosure for any reconstruction, and a clear delete/revoke path. Upload and session creation are not enabled in this build." accent="teal" />
    </NavayiScreen>
  );
}

const albumStyles = StyleSheet.create({
  empty: { minHeight: 280, borderRadius: 26, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center", padding: 26, gap: 14 },
  icon: { color: COLORS.gold, fontSize: 44 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: "800", textAlign: "center" },
  body: { color: COLORS.muted, fontSize: 13, lineHeight: 21, textAlign: "center", maxWidth: 300 },
});
