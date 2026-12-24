import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS, type Accent } from "@/constants/navayi";
import {
  BackHeader,
  InfoBanner,
  NavayiScreen,
  Pill,
  PrimaryButton,
  SectionHeader,
  styles,
} from "@/components/navayi/ui";
import {
  BUILT_IN_NARRATORS,
  type BuiltInNarratorKey,
} from "@/lib/voice-memory/domain";

const VOICE_ACCENTS: Record<BuiltInNarratorKey, Accent> = {
  mother: "warm",
  father: "gold",
  young_man: "blue",
  young_woman: "lavender",
};

const VOICE_ICONS: Record<BuiltInNarratorKey, keyof typeof Ionicons.glyphMap> = {
  mother: "heart-outline",
  father: "shield-outline",
  young_man: "mic-outline",
  young_woman: "sparkles-outline",
};

export default function VoiceExperienceScreen() {
  const [selectedKey, setSelectedKey] = useState<BuiltInNarratorKey>("mother");
  const selectedVoice = BUILT_IN_NARRATORS.find((voice) => voice.key === selectedKey) ?? BUILT_IN_NARRATORS[0];
  const accent = VOICE_ACCENTS[selectedKey];

  return (
    <NavayiScreen>
      <BackHeader title="Voice experience" subtitle="Four familiar ways to tell a story" />

      <View style={voiceStyles.hero}>
        <Pill accent={accent} icon="volume-high-outline">راوی انتخاب‌شده</Pill>
        <View style={[voiceStyles.orb, { borderColor: `${COLORS[accent]}70`, backgroundColor: `${COLORS[accent]}18` }]}>
          <Ionicons name={VOICE_ICONS[selectedKey]} size={34} color={COLORS[accent]} />
        </View>
        <Text style={voiceStyles.heroTitle}>{selectedVoice.name}</Text>
        <Text style={voiceStyles.description}>{selectedVoice.description}</Text>
        <Text style={voiceStyles.useCase}>{selectedVoice.primaryUse}</Text>
        <PrimaryButton title="پیش‌شنوی صدا فعلاً متصل نیست" icon="headset-outline" disabled accent={accent} />
      </View>

      <SectionHeader title="چهار راوی اصلی" />
      <View style={voiceStyles.grid}>
        {BUILT_IN_NARRATORS.map((voice) => {
          const selected = voice.key === selectedKey;
          const itemAccent = VOICE_ACCENTS[voice.key];
          return (
            <Pressable
              key={voice.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`انتخاب راوی ${voice.name}`}
              onPress={() => setSelectedKey(voice.key)}
              style={[
                voiceStyles.voiceCard,
                selected && { borderColor: COLORS[itemAccent], backgroundColor: `${COLORS[itemAccent]}12` },
              ]}
            >
              <View style={[voiceStyles.avatar, { backgroundColor: `${COLORS[itemAccent]}20` }]}>
                <Ionicons name={VOICE_ICONS[voice.key]} size={20} color={COLORS[itemAccent]} />
              </View>
              <Text style={voiceStyles.voiceName}>{voice.name}</Text>
              <Text style={voiceStyles.voiceUse}>{voice.primaryUse}</Text>
              {selected && <Ionicons name="checkmark-circle" size={17} color={COLORS[itemAccent]} />}
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title="صدای تو" />
      <View style={voiceStyles.customCard}>
        <Text style={voiceStyles.customTitle}>پروفایل‌های صوتی شخصی</Text>
        <Text style={styles.body}>
          صدای خودت را با رضایت و تأیید مالک صدا به یک پروفایل اختصاصی تبدیل کن؛ عکس همان پروفایل در قاب خانه نمایش داده می‌شود.
        </Text>
        <View style={voiceStyles.frames}>
          {[1, 2].map((slot) => (
            <View key={slot} style={voiceStyles.frame}>
              <Ionicons name="image-outline" size={25} color={COLORS.dim} />
              <Text style={voiceStyles.frameTitle}>قاب {slot}</Text>
              <Text style={voiceStyles.frameState}>خالی</Text>
            </View>
          ))}
        </View>
        <Text style={voiceStyles.note}>
          ساخت پروفایل، بارگذاری صدا و عکس و اتصال امن به سرویس هنوز در حال پیاده‌سازی است. هیچ فایل صوتی در این صفحه ضبط یا ارسال نمی‌شود.
        </Text>
        <PrimaryButton title="استودیوی صدای تو هنوز آماده نیست" icon="lock-closed-outline" disabled accent="warm" />
      </View>

      <InfoBanner
        icon="shield-checkmark-outline"
        title="حریم خصوصی صدا"
        body="کلون‌سازی فقط با رضایت قابل‌اثبات صاحب صدا انجام می‌شود. فایل خام صدا و عکس باید در فضای خصوصی حساب نگهداری شوند."
        accent="teal"
      />
      <InfoBanner
        icon="information-circle-outline"
        title="وضعیت اتصال"
        body="این صفحه اکنون هویت چهار راوی را نمایش می‌دهد؛ تولید و پیش‌شنوی واقعی فارسی و مکالمه زنده هنوز به موتور صوتی متصل نشده‌اند."
        accent="blue"
      />
    </NavayiScreen>
  );
}

const voiceStyles = StyleSheet.create({
  hero: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    padding: 18,
    marginTop: 4,
    alignItems: "stretch",
  },
  orb: {
    width: 94,
    height: 94,
    borderRadius: 47,
    borderWidth: 1,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    marginBottom: 14,
  },
  heroTitle: { color: COLORS.text, fontSize: 24, fontWeight: "800", textAlign: "center" },
  description: { color: COLORS.text, fontSize: 14, lineHeight: 23, textAlign: "center", marginTop: 9 },
  useCase: { color: COLORS.muted, fontSize: 12, textAlign: "center", marginTop: 9, marginBottom: 18 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  voiceCard: {
    width: "48%",
    minHeight: 145,
    flexGrow: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    padding: 13,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  avatar: { width: 43, height: 43, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  voiceName: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  voiceUse: { color: COLORS.muted, fontSize: 10, lineHeight: 15, textAlign: "center" },
  customCard: { borderRadius: 22, borderWidth: 1, borderColor: `${COLORS.warm}55`, backgroundColor: `${COLORS.warm}0A`, padding: 16 },
  customTitle: { color: COLORS.text, fontSize: 17, fontWeight: "800", marginBottom: 7 },
  frames: { flexDirection: "row", gap: 12, marginTop: 16, marginBottom: 12 },
  frame: {
    flex: 1,
    minHeight: 112,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.dim,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  frameTitle: { color: COLORS.text, fontSize: 12, fontWeight: "700" },
  frameState: { color: COLORS.dim, fontSize: 10 },
  note: { color: COLORS.muted, fontSize: 11, lineHeight: 17, marginBottom: 14 },
});
