import { Ionicons } from "@expo/vector-icons";
import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { detectDirection } from "@/lib/text-direction";
import { COLORS, type Accent, type IconName } from "@/constants/navayi";
import { accentColor, alpha, RADII, SPACING } from "./tokens";

/** Card — surface #071326, subtle border, optional active accent bar (turquoise). */
export function Card({ children, active = false, onPress, style, label }: { children: ReactNode; active?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string }) {
  const body = (
    <View style={[ds.card, active && { borderColor: COLORS.primary }, style]}>
      {active && <View style={ds.cardBar} />}
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }} onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.85 }}>
      {body}
    </Pressable>
  );
}

/** Chip — selectable pill. States: default, selected, disabled. */
export function Chip({ label, selected = false, disabled = false, accent = "teal", icon, onPress }: { label: string; selected?: boolean; disabled?: boolean; accent?: Accent; icon?: IconName; onPress?: () => void }) {
  const tint = accentColor(accent);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      hitSlop={6}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [ds.chip, { borderColor: selected ? tint : COLORS.border, backgroundColor: selected ? alpha(accent, "22") : "transparent" }, disabled && { opacity: 0.4 }, pressed && { opacity: 0.8 }]}
    >
      {icon && <Ionicons name={icon} size={14} color={selected ? tint : COLORS.muted} />}
      <Text style={[ds.chipText, { color: selected ? COLORS.text : COLORS.muted }]}>{label}</Text>
    </Pressable>
  );
}

/** Input — direction follows the typed text so Persian and Latin both align correctly. States: default, focused, error, disabled. */
export function Input({ label, error, disabled, value, onChangeText, ...rest }: TextInputProps & { label: string; error?: string; disabled?: boolean }) {
  const [focused, setFocused] = useState(false);
  const direction = detectDirection(value ?? rest.placeholder ?? "");
  return (
    <View style={{ opacity: disabled ? 0.45 : 1 }}>
      <Text style={ds.inputLabel}>{label}</Text>
      <TextInput
        {...rest}
        value={value}
        onChangeText={onChangeText}
        editable={!disabled}
        accessibilityLabel={label}
        placeholderTextColor={COLORS.dim}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[ds.input, { borderColor: error ? COLORS.danger : focused ? COLORS.primary : COLORS.border, textAlign: direction === "rtl" ? "right" : "left", writingDirection: direction }]}
      />
      {error ? <Text style={ds.inputError} accessibilityLiveRegion="polite">{error}</Text> : null}
    </View>
  );
}

/** Modal — centred dialog with a dim backdrop; closes on backdrop tap and Android back. */
export function NavayiModal({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={ds.backdrop} onPress={onClose} accessibilityLabel="Close dialog">
        <Pressable style={ds.dialog} accessibilityViewIsModal>
          <Text style={ds.dialogTitle}>{title}</Text>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** BottomSheet — anchored to the bottom; same dismissal rules as the modal. */
export function BottomSheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <Pressable style={[ds.backdrop, { justifyContent: "flex-end", padding: 0 }]} onPress={onClose} accessibilityLabel="Close sheet">
        <Pressable style={ds.sheet} accessibilityViewIsModal>
          <View style={ds.grabber} />
          <Text style={ds.dialogTitle}>{title}</Text>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** State panels: loading, empty, error (with retry). Never show provider names here. */
export function StatePanel({ kind, title, message, onRetry }: { kind: "loading" | "empty" | "error"; title?: string; message?: string; onRetry?: () => void }) {
  const icon: IconName = kind === "error" ? "cloud-offline-outline" : "sparkles-outline";
  const defaults = {
    loading: { title: "One moment", message: "Preparing your space." },
    empty: { title: "Nothing here yet", message: "When you add something, it will appear here." },
    error: { title: "Something went quiet", message: "Check your connection and try again." },
  }[kind];
  return (
    <View style={ds.state} accessibilityRole={kind === "error" ? "alert" : "summary"}>
      {kind === "loading" ? <ActivityIndicator color={COLORS.primary} /> : <Ionicons name={icon} size={28} color={kind === "error" ? COLORS.danger : COLORS.gold} />}
      <Text style={ds.stateTitle}>{title ?? defaults.title}</Text>
      <Text style={ds.stateMessage}>{message ?? defaults.message}</Text>
      {kind === "error" && onRetry && (
        <Pressable accessibilityRole="button" accessibilityLabel="Try again" onPress={onRetry} style={ds.retry}>
          <Text style={ds.retryText}>Try again</Text>
        </Pressable>
      )}
    </View>
  );
}

const ds = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, overflow: "hidden" },
  cardBar: { position: "absolute", top: 0, bottom: 0, left: 0, width: 3, backgroundColor: COLORS.primary },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderRadius: RADII.pill, paddingHorizontal: 12, minWidth: 48, minHeight: 48 },
  chipText: { fontSize: 13, fontWeight: "600" },
  inputLabel: { color: COLORS.muted, fontSize: 12, fontWeight: "700", marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: RADII.md, paddingHorizontal: 14, color: COLORS.text, backgroundColor: COLORS.surfaceMuted, fontSize: 15, lineHeight: 22 },
  inputError: { color: COLORS.danger, fontSize: 12, marginTop: 6 },
  backdrop: { flex: 1, backgroundColor: "#040D1CCC", justifyContent: "center", padding: SPACING.xl },
  dialog: { backgroundColor: COLORS.surface, borderRadius: RADII.lg, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.xl, gap: SPACING.md },
  sheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: RADII.xxl, borderTopRightRadius: RADII.xxl, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.xl, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  grabber: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border },
  dialogTitle: { color: COLORS.text, fontSize: 18, fontWeight: "700" },
  state: { alignItems: "center", gap: SPACING.sm, padding: SPACING.xxl },
  stateTitle: { color: COLORS.text, fontSize: 16, fontWeight: "700" },
  stateMessage: { color: COLORS.muted, fontSize: 13, lineHeight: 20, textAlign: "center" },
  retry: { marginTop: SPACING.sm, minHeight: 48, paddingHorizontal: 18, borderRadius: RADII.pill, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  retryText: { color: COLORS.ink, fontWeight: "800", fontSize: 13 },
});
