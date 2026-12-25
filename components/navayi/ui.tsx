import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Animated,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import type { ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS, type Accent, type AudioItem, type Mood } from "@/constants/navayi";
import { accentColor } from "./tokens";
import { hitSlopForTarget } from "@/lib/accessibility/metrics";

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.ink },
  root: { flex: 1, backgroundColor: COLORS.ink },
  content: { paddingHorizontal: 20, paddingBottom: 120 },
  row: { flexDirection: "row", alignItems: "center" },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: COLORS.muted, fontSize: 11, fontWeight: "700", letterSpacing: 1.6, textTransform: "uppercase" },
  title: { color: COLORS.text, fontSize: 30, lineHeight: 36, fontWeight: "700", letterSpacing: -0.7 },
  sectionTitle: { color: COLORS.text, fontSize: 20, lineHeight: 26, fontWeight: "700", letterSpacing: -0.2 },
  body: { color: COLORS.muted, fontSize: 14, lineHeight: 21 },
  tiny: { color: COLORS.muted, fontSize: 11, lineHeight: 16 },
  card: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 24 },
  mutedCard: { backgroundColor: COLORS.surfaceMuted, borderColor: COLORS.border, borderWidth: 1, borderRadius: 22 },
});

export function NavayiScreen({
  children,
  scroll = true,
  contentStyle,
}: {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, contentStyle]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safe}>
      <View style={styles.root}>{content}</View>
    </SafeAreaView>
  );
}

export function AmbientBackdrop({
  children,
  accent = "lavender",
  secondary = "blue",
  style,
  intensity = 1,
}: {
  children: ReactNode;
  accent?: Accent;
  secondary?: Accent;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}) {
  const glow = useMemo(() => new Animated.Value(0.82), []);
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 3200, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(glow, { toValue: 0.82, duration: 3200, useNativeDriver: Platform.OS !== "web" }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [glow]);

  return (
    <View style={[{ position: "relative", overflow: "hidden" }, style]}>
      <Animated.View
        pointerEvents="none"
        style={[
          localStyles.glow,
          { backgroundColor: accentColor(accent), opacity: 0.11 * intensity, transform: [{ scale: glow }] },
        ]}
      />
      <View
        pointerEvents="none"
        style={[localStyles.glowSecondary, { backgroundColor: accentColor(secondary), opacity: 0.08 * intensity }]}
      />
      <View style={{ position: "relative" }}>{children}</View>
    </View>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.row}>
      <View style={localStyles.brandIcon}>
        <View style={localStyles.brandWaveOne} />
        <View style={localStyles.brandWaveTwo} />
        <View style={localStyles.brandStar} />
      </View>
      {!compact && <Text style={localStyles.brandWord}>NAVAYI</Text>}
    </View>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  tint = COLORS.text,
  size = 42,
  filled = false,
  disabled = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  label?: string;
  tint?: string;
  size?: number;
  filled?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? String(icon)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        { width: size + 2 * hitSlopForTarget(size, size), height: size + 2 * hitSlopForTarget(size, size), alignItems: "center", justifyContent: "center" },
        pressed && !disabled && { opacity: 0.72, transform: [{ scale: 0.96 }] },
        disabled && { opacity: 0.42 },
      ]}
    >
      <View style={[localStyles.iconButton, { width: size, height: size, borderRadius: size / 2, backgroundColor: filled ? COLORS.primary : COLORS.surfaceMuted }]}>
        <Ionicons name={icon} size={20} color={filled ? COLORS.ink : tint} />
      </View>
    </Pressable>
  );
}

export function BackHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={[styles.between, { marginBottom: 24 }]}> 
      <View style={styles.row}>
        <IconButton icon="arrow-back" label="Go back" onPress={() => router.back()} />
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {subtitle && <Text style={[styles.tiny, { marginTop: 2 }]}>{subtitle}</Text>}
        </View>
      </View>
      {right}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={[styles.between, { marginTop: 26, marginBottom: 14 }]}> 
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <Pressable accessibilityRole="button" accessibilityLabel={action} hitSlop={4} onPress={onAction} style={({ pressed }) => [ { minHeight: 48, minWidth: 48, alignItems: "center", justifyContent: "center" }, pressed && { opacity: 0.6 }]}>
          <Text style={localStyles.link}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Pill({ children, accent = "lavender", icon }: { children: ReactNode; accent?: Accent; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={[localStyles.pill, { borderColor: `${accentColor(accent)}55`, backgroundColor: `${accentColor(accent)}18` }]}> 
      {icon && <Ionicons name={icon} size={12} color={accentColor(accent)} style={{ marginRight: 5 }} />}
      <Text style={[localStyles.pillText, { color: accentColor(accent) }]}>{children}</Text>
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  icon,
  full = true,
  accent = "teal",
  disabled = false,
}: {
  title: string;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  full?: boolean;
  accent?: Accent;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        localStyles.primaryButton,
        { backgroundColor: accentColor(accent), alignSelf: full ? "stretch" : "flex-start" },
        pressed && !disabled && { opacity: 0.84, transform: [{ scale: 0.985 }] },
        disabled && { opacity: 0.42 },
      ]}
    >
      <Text style={localStyles.primaryText}>{title}</Text>
      {icon && <Ionicons name={icon} size={18} color={COLORS.ink} style={{ marginLeft: 10 }} />}
    </Pressable>
  );
}

export function OutlineButton({ title, onPress, icon, disabled = false }: { title: string; onPress?: () => void; icon?: keyof typeof Ionicons.glyphMap; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [localStyles.outlineButton, pressed && !disabled && { opacity: 0.7 }, disabled && { opacity: 0.42 }]}
    >
      <Text style={localStyles.outlineText}>{title}</Text>
      {icon && <Ionicons name={icon} size={17} color={COLORS.text} style={{ marginLeft: 8 }} />}
    </Pressable>
  );
}

export function MoodOrb({ mood, selected, onPress }: { mood: Mood; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={mood.label} accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [{ alignItems: "center", width: 74 }, pressed && { opacity: 0.75 }]}> 
      <View style={[localStyles.moodOrb, { backgroundColor: `${accentColor(mood.accent)}22`, borderColor: selected ? accentColor(mood.accent) : `${accentColor(mood.accent)}55` }, selected && localStyles.moodOrbSelected]}>
        <Ionicons name={mood.icon} size={23} color={accentColor(mood.accent)} />
      </View>
      <Text numberOfLines={2} style={[localStyles.moodLabel, selected && { color: COLORS.text }]}>{mood.label}</Text>
    </Pressable>
  );
}

export function RealmCard({
  title,
  subtitle,
  meta,
  accent = "lavender",
  icon = "moon-outline",
  onPress,
  wide = false,
}: {
  title: string;
  subtitle: string;
  meta?: string;
  accent?: Accent;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  wide?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${title}`}
      onPress={onPress}
      style={({ pressed }) => [localStyles.realmCard, { width: wide ? "100%" : 252 }, pressed && { opacity: 0.78, transform: [{ scale: 0.985 }] }]}
    >
      <View style={[localStyles.realmGlow, { backgroundColor: accentColor(accent) }]} />
      <View style={styles.between}>
        <View style={[localStyles.realmIcon, { backgroundColor: `${accentColor(accent)}26` }]}><Ionicons name={icon} size={21} color={accentColor(accent)} /></View>
        {meta && <Text style={localStyles.realmMeta}>{meta}</Text>}
      </View>
      <Text style={localStyles.realmTitle}>{title}</Text>
      <Text style={localStyles.realmSubtitle}>{subtitle}</Text>
      <View style={[styles.row, { marginTop: 16 }]}><Text style={[localStyles.link, { color: accentColor(accent) }]}>Open realm</Text><Ionicons name="arrow-forward" size={15} color={accentColor(accent)} style={{ marginLeft: 6 }} /></View>
    </Pressable>
  );
}

export function AudioRow({ item, onPress, playing = false }: { item: AudioItem; onPress?: () => void; playing?: boolean }) {
  return (
    <View style={localStyles.audioRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${playing ? "Pause" : "Play"} ${item.title}`} onPress={onPress} style={({ pressed }) => [{ flex: 1, flexDirection: "row", alignItems: "center", minWidth: 0 }, pressed && { opacity: 0.68 }]}>
        <View style={[localStyles.audioThumb, { backgroundColor: `${accentColor(item.accent)}20` }]}>
          <Ionicons name={item.icon} size={20} color={accentColor(item.accent)} />
        </View>
        <View style={{ flex: 1, marginHorizontal: 12, minWidth: 0 }}>
          <Text numberOfLines={1} style={localStyles.audioTitle}>{item.title}</Text>
          <Text numberOfLines={1} style={localStyles.audioMeta}>{item.subtitle}  ·  {item.duration}</Text>
        </View>
      </Pressable>
      <IconButton icon={playing ? "pause" : "play"} size={34} filled={playing} tint={COLORS.text} onPress={onPress} label={playing ? "Pause" : "Play"} />
    </View>
  );
}

export function Waveform({ active = 8, color = COLORS.lavender, compact = false }: { active?: number; color?: string; compact?: boolean }) {
  const heights = [7, 12, 17, 11, 24, 16, 30, 19, 36, 14, 27, 17, 11, 21, 14, 8, 18, 12, 7, 15, 9, 6];
  return (
    <View style={[styles.row, { height: compact ? 30 : 48, alignItems: "center" }]}> 
      {heights.map((height, index) => (
        <View key={`${height}-${index}`} style={{ width: compact ? 3 : 4, height: compact ? Math.max(4, height * 0.65) : height, borderRadius: 5, marginRight: compact ? 3 : 4, backgroundColor: index <= active ? color : `${String(color)}35` }} />
      ))}
    </View>
  );
}

export function ProgressBar({ progress, color = COLORS.lavender, height = 4 }: { progress: number; color?: string; height?: number }) {
  const safeProgress = Math.max(0, Math.min(1, progress));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 1, now: safeProgress }} style={{ height, borderRadius: height / 2, backgroundColor: COLORS.border, overflow: "hidden" }}>
      <View style={{ width: `${safeProgress * 100}%`, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function QuickActionCard({ icon, title, subtitle, accent = "lavender", onPress }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; accent?: Accent; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} onPress={onPress} style={({ pressed }) => [localStyles.quickAction, pressed && { opacity: 0.72 }]}>
      <View style={[localStyles.quickActionIcon, { backgroundColor: `${accentColor(accent)}1B` }]}>
        <Ionicons name={icon} size={16} color={accentColor(accent)} />
      </View>
      <Text style={localStyles.quickActionTitle}>{title}</Text>
      <Text style={localStyles.quickActionSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

export function LivingLight({ accent = "lavender", progress = 0.22, compact = false }: { accent?: Accent; progress?: number; compact?: boolean }) {
  const scale = useMemo(() => new Animated.Value(0.95), []);
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.08, duration: 2500, useNativeDriver: Platform.OS !== "web" }),
      Animated.timing(scale, { toValue: 0.95, duration: 2500, useNativeDriver: Platform.OS !== "web" }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [scale]);
  return (
    <View style={[localStyles.livingLight, compact && { height: 80, width: 80 }]}> 
      <Animated.View style={[localStyles.lightCore, { backgroundColor: accentColor(accent), transform: [{ scale }] }, compact && { width: 46, height: 46 }]} />
      <View style={[localStyles.lightRing, { borderColor: `${accentColor(accent)}70` }, compact && { width: 62, height: 62 }]} />
      <View style={[localStyles.lightProgress, { borderTopColor: accentColor(accent), transform: [{ rotate: `${Math.max(0, Math.min(360, progress * 360))}deg` }] }, compact && { width: 70, height: 70 }]} />
    </View>
  );
}

export function MiniPlayer({ title, subtitle, onPress, playing = false, progress = 0, onPlayingChange }: { title: string; subtitle: string; onPress?: () => void; playing?: boolean; progress?: number; onPlayingChange?: (playing: boolean) => void }) {
  const router = useRouter();
  const handlePress = onPress ?? (() => router.push("/player"));
  return (
    <View style={localStyles.miniPlayer}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open player: ${title}`} onPress={handlePress} style={({ pressed }) => [{ flex: 1, flexDirection: "row", alignItems: "center", minWidth: 0 }, pressed && { opacity: 0.82 }]}>
        <LivingLight compact accent="lavender" progress={progress} />
        <View style={{ flex: 1, marginLeft: 10, minWidth: 0 }}>
          <Text numberOfLines={1} style={localStyles.miniTitle}>{title}</Text>
          <Text numberOfLines={1} style={localStyles.miniMeta}>{subtitle}</Text>
        </View>
      </Pressable>
      <IconButton icon={playing ? "pause" : "play"} size={36} filled label={playing ? "Pause" : "Play"} onPress={() => onPlayingChange?.(!playing)} />
    </View>
  );
}

export function ToggleRow({ icon, title, subtitle, value, onValueChange }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <View style={localStyles.toggleRow}>
      <View style={localStyles.settingIcon}><Ionicons name={icon} size={18} color={COLORS.lavender} /></View>
      <View style={{ flex: 1, marginHorizontal: 12 }}>
        <Text style={localStyles.audioTitle}>{title}</Text>
        <Text style={localStyles.audioMeta}>{subtitle}</Text>
      </View>
      <Switch accessibilityRole="switch" accessibilityLabel={title} accessibilityHint={subtitle} accessibilityState={{ checked: value }} value={value} onValueChange={onValueChange} trackColor={{ false: COLORS.border, true: `${COLORS.lavender}80` }} thumbColor={value ? COLORS.lavender : COLORS.muted} />
    </View>
  );
}

export function InfoBanner({ icon = "information-circle-outline", title, body, accent = "blue" }: { icon?: keyof typeof Ionicons.glyphMap; title: string; body: string; accent?: Accent }) {
  return (
    <View style={[localStyles.infoBanner, { borderColor: `${accentColor(accent)}44`, backgroundColor: `${accentColor(accent)}10` }]}> 
      <Ionicons name={icon} size={19} color={accentColor(accent)} />
      <View style={{ flex: 1, marginLeft: 10 }}><Text style={localStyles.infoTitle}>{title}</Text><Text style={localStyles.infoBody}>{body}</Text></View>
    </View>
  );
}

const localStyles = StyleSheet.create({
  glow: { position: "absolute", width: 260, height: 260, borderRadius: 130, top: -100, right: -80 },
  glowSecondary: { position: "absolute", width: 200, height: 200, borderRadius: 100, bottom: -110, left: -100 },
  brandIcon: { width: 29, height: 29, borderRadius: 10, backgroundColor: `${COLORS.lavender}24`, borderWidth: 1, borderColor: `${COLORS.lavender}65`, alignItems: "center", justifyContent: "center", position: "relative" },
  brandWaveOne: { width: 14, height: 7, borderTopWidth: 2, borderColor: COLORS.lavender, borderRadius: 10, transform: [{ rotate: "-17deg" }] },
  brandWaveTwo: { position: "absolute", width: 10, height: 5, borderTopWidth: 2, borderColor: COLORS.teal, borderRadius: 10, transform: [{ rotate: "16deg" }], top: 14 },
  brandStar: { position: "absolute", width: 4, height: 4, borderRadius: 4, backgroundColor: COLORS.gold, top: 6, right: 5 },
  brandWord: { color: COLORS.text, fontWeight: "700", letterSpacing: 2.4, fontSize: 14, marginLeft: 10 },
  iconButton: { alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  link: { color: COLORS.lavender, fontSize: 13, fontWeight: "700" },
  pill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", borderWidth: 1, borderRadius: 30, paddingHorizontal: 10, paddingVertical: 6 },
  pillText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.3 },
  primaryButton: { minHeight: 54, borderRadius: 18, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  primaryText: { color: COLORS.ink, fontSize: 15, fontWeight: "800", letterSpacing: 0.1 },
  outlineButton: { minHeight: 50, borderRadius: 17, paddingHorizontal: 17, borderWidth: 1, borderColor: COLORS.border, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  outlineText: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  moodOrb: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  moodOrbSelected: { shadowColor: COLORS.lavender, shadowRadius: 12, shadowOpacity: 0.8, elevation: 7 },
  moodLabel: { color: COLORS.muted, fontSize: 11, textAlign: "center", lineHeight: 14 },
  realmCard: { minHeight: 178, borderRadius: 24, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 18, marginRight: 12, overflow: "hidden" },
  realmGlow: { position: "absolute", width: 160, height: 160, borderRadius: 80, right: -75, top: -66, opacity: 0.11 },
  realmIcon: { width: 42, height: 42, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  realmMeta: { color: COLORS.muted, fontSize: 11, fontWeight: "700" },
  realmTitle: { color: COLORS.text, fontSize: 18, lineHeight: 22, fontWeight: "800", marginTop: 16 },
  realmSubtitle: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 5, maxWidth: 180 },
  audioRow: { minHeight: 70, flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  quickAction: { flex: 1, minHeight: 82, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, padding: 11 },
  quickActionIcon: { width: 28, height: 28, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 7 },
  quickActionTitle: { color: COLORS.text, fontSize: 12, fontWeight: "800" },
  quickActionSubtitle: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  audioThumb: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  audioTitle: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
  audioMeta: { color: COLORS.muted, fontSize: 11, marginTop: 4, lineHeight: 15 },
  livingLight: { width: 108, height: 108, alignItems: "center", justifyContent: "center" },
  lightCore: { width: 58, height: 58, borderRadius: 30, opacity: 0.75, shadowColor: COLORS.lavender, shadowOpacity: 0.6, shadowRadius: 20, elevation: 7 },
  lightRing: { position: "absolute", width: 88, height: 88, borderRadius: 50, borderWidth: 1, opacity: 0.7 },
  lightProgress: { position: "absolute", width: 98, height: 98, borderRadius: 50, borderWidth: 2, borderColor: "transparent", opacity: 0.9 },
  miniPlayer: { minHeight: 66, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceElevated, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", marginTop: 18 },
  miniTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  miniMeta: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  toggleRow: { minHeight: 76, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border },
  settingIcon: { width: 38, height: 38, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: `${COLORS.lavender}14` },
  infoBanner: { flexDirection: "row", padding: 14, borderWidth: 1, borderRadius: 18, marginTop: 14 },
  infoTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  infoBody: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 3 },
});
