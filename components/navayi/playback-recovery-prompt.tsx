import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/navayi";
import { audioEngine } from "@/lib/audio-engine";
import { playbackRecovery } from "@/lib/recovery/playback-recovery-runtime";
import type { PreparedPlaybackRecovery } from "@/lib/recovery/playback-recovery-coordinator";

type Props = { visible: boolean };

export function PlaybackRecoveryPrompt({ visible }: Props) {
  const [prepared, setPrepared] = useState<PreparedPlaybackRecovery | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const preparedRef = useRef<PreparedPlaybackRecovery | null>(null);
  preparedRef.current = prepared;

  const prepare = useCallback(async () => {
    try {
      const result = await playbackRecovery.prepare();
      preparedRef.current = result;
      setPrepared(result);
    } catch {
      setMessage("برای بررسی ادامه پخش، اتصال اینترنت را بررسی کنید.");
    }
  }, []);

  const saveCurrent = useCallback(async () => {
    const snapshot = audioEngine.getSnapshot();
    if (!snapshot.queue.length || snapshot.currentIndex < 0 || snapshot.currentIndex >= snapshot.queue.length) return;
    try {
      await playbackRecovery.save({
        trackIds: snapshot.queue.map((track) => track.id),
        currentIndex: snapshot.currentIndex,
        positionSeconds: snapshot.currentTime,
        volume: snapshot.volume,
        repeat: snapshot.repeat,
      });
    } catch {
      // A failed checkpoint must not interrupt audio playback.
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    let mounted = true;
    void prepare();
    const checkpoint = setInterval(() => { if (mounted) void saveCurrent(); }, 15_000);
    const appState = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        void saveCurrent();
      } else if (!preparedRef.current) {
        void prepare();
      }
    });
    return () => {
      mounted = false;
      clearInterval(checkpoint);
      appState.remove();
      void saveCurrent();
    };
  }, [visible, prepare, saveCurrent]);

  const resume = async () => {
    if (!prepared || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const restored = await playbackRecovery.resume(prepared);
      if (restored) {
        preparedRef.current = null;
        setPrepared(null);
      } else {
        setMessage("صدا هنوز آماده نیست. دوباره تلاش کنید.");
      }
    } catch {
      setMessage("ادامه پخش ممکن نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  };

  const dismiss = async () => {
    setBusy(true);
    try {
      await playbackRecovery.clear();
      preparedRef.current = null;
      setPrepared(null);
      setMessage(null);
    } finally {
      setBusy(false);
    }
  };

  if (!visible || !prepared) return null;
  const currentTrack = prepared.tracks[prepared.snapshot.currentIndex];
  const minutes = Math.floor(prepared.snapshot.positionSeconds / 60);
  const seconds = Math.floor(prepared.snapshot.positionSeconds % 60).toString().padStart(2, "0");

  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <View style={styles.card}>
        <Text style={styles.eyebrow}>ادامه تجربه صوتی</Text>
        <Text style={styles.title} numberOfLines={1}>{currentTrack?.title ?? "صدای ذخیره‌شده"}</Text>
        <Text style={styles.subtitle}>آخرین موقعیت پخش: {minutes}:{seconds}</Text>
        {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityLabel="ادامه پخش از آخرین موقعیت" disabled={busy} onPress={() => void resume()} style={[styles.primary, busy && styles.disabled]}>
            <Text style={styles.primaryText}>{busy ? "..." : "ادامه پخش"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="نادیده گرفتن وضعیت ذخیره‌شده" disabled={busy} onPress={() => void dismiss()} style={styles.secondary}>
            <Text style={styles.secondaryText}>نادیده گرفتن</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 14, right: 14, top: 12, zIndex: 50 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, padding: 15, backgroundColor: COLORS.surface, shadowColor: "#000000", shadowOpacity: 0.3, shadowRadius: 18, elevation: 12 },
  eyebrow: { color: COLORS.teal, fontSize: 11, fontWeight: "800", textAlign: "right" },
  title: { color: COLORS.text, fontSize: 15, fontWeight: "800", textAlign: "right", marginTop: 5 },
  subtitle: { color: COLORS.muted, fontSize: 11, textAlign: "right", marginTop: 4 },
  message: { color: COLORS.warm, fontSize: 11, textAlign: "right", marginTop: 8 },
  actions: { flexDirection: "row-reverse", gap: 9, marginTop: 12 },
  primary: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: COLORS.teal, alignItems: "center", justifyContent: "center" },
  primaryText: { color: COLORS.ink, fontSize: 13, fontWeight: "900" },
  secondary: { minWidth: 112, minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  secondaryText: { color: COLORS.text, fontSize: 12, fontWeight: "700" },
  disabled: { opacity: 0.55 },
});
