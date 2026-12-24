import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "@/constants/navayi";
import { getAppBackendServices } from "@/lib/backend/runtime";
import type { EntityRecord } from "@/lib/backend/services";
import { toPlayableTrack } from "@/lib/backend/audio-mapping";
import { audioEngine } from "@/lib/audio-engine";
import { createPlaybackRecoveryCoordinator, type PreparedPlaybackRecovery } from "@/lib/recovery/playback-recovery-coordinator";

export function PlaybackRecoveryManager() {
  const [prepared, setPrepared] = useState<PreparedPlaybackRecovery | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const preparedRef = useRef<PreparedPlaybackRecovery | null>(null);
  const recoveryReady = useRef(false);
  const lastQueueSignature = useRef("");

  const coordinator = useMemo(() => createPlaybackRecoveryCoordinator<EntityRecord>({
    storage: AsyncStorage,
    getCurrentUser: async () => (await getAppBackendServices()).auth.getCurrentUser(),
    getContent: async (id) => (await getAppBackendServices()).content.get(id),
    toTrack: toPlayableTrack,
    setQueue: (queue, autoplay) => audioEngine.setQueue(queue, autoplay),
    setVolume: (volume) => audioEngine.setVolume(volume),
    setRepeat: (repeat) => audioEngine.setRepeat(repeat),
    skipTo: (index) => audioEngine.skipTo(index),
    waitUntilReady: () => audioEngine.waitUntilReady(8_000),
    seekTo: (seconds) => audioEngine.seekTo(seconds),
    play: () => audioEngine.play(),
    clearQueue: () => audioEngine.clear(),
  }), []);

  const prepareRecovery = useCallback(async () => {
    try {
      const result = await coordinator.prepare();
      preparedRef.current = result;
      setPrepared(result);
      setMessage(null);
    } catch {
      setMessage("برای بررسی ادامه پخش، اتصال اینترنت را بررسی کنید.");
    } finally {
      recoveryReady.current = true;
    }
  }, [coordinator]);

  useEffect(() => {
    let active = true;
    void coordinator.prepare().then((result) => {
      if (!active) return;
      preparedRef.current = result;
      setPrepared(result);
      setMessage(null);
    }).catch(() => {
      if (!active) return;
      setMessage("برای بررسی ادامه پخش، اتصال اینترنت را بررسی کنید.");
    }).finally(() => {
      if (active) recoveryReady.current = true;
    });
    return () => { active = false; };
  }, [coordinator]);

  const persistCurrent = useCallback(async () => {
    if (!recoveryReady.current || preparedRef.current) return;
    const snapshot = audioEngine.getSnapshot();
    if (!snapshot.queue.length || snapshot.currentIndex < 0) return;
    try {
      await coordinator.save({
        trackIds: snapshot.queue.map((track) => track.id),
        currentIndex: snapshot.currentIndex,
        positionSeconds: snapshot.currentTime,
        volume: snapshot.volume,
        repeat: snapshot.repeat,
      });
    } catch {
      // Recovery is best-effort; playback must never be blocked by local persistence.
    }
  }, [coordinator]);

  useEffect(() => {
    const interval = setInterval(() => { void persistCurrent(); }, 15_000);
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "inactive" || state === "background") void persistCurrent();
      else if (state === "active" && !preparedRef.current && message) void prepareRecovery();
    });
    const unsubscribe = audioEngine.subscribe(() => {
      if (!recoveryReady.current) return;
      const snapshot = audioEngine.getSnapshot();
      const signature = snapshot.queue.length > 0 && snapshot.currentIndex >= 0
        ? snapshot.queue.map((track) => track.id).join("|") + ":" + snapshot.currentIndex
        : "";
      if (signature === lastQueueSignature.current) return;
      lastQueueSignature.current = signature;
      if (!signature) {
        if (!preparedRef.current) void coordinator.clear().catch(() => undefined);
      } else {
        void persistCurrent();
      }
    });
    return () => {
      clearInterval(interval);
      appState.remove();
      unsubscribe();
    };
  }, [coordinator, persistCurrent, prepareRecovery, message]);

  const dismiss = useCallback(async () => {
    if (!preparedRef.current) {
      setMessage(null);
      return;
    }
    setBusy(true);
    try {
      await coordinator.clear();
      preparedRef.current = null;
      setPrepared(null);
      setMessage(null);
    } catch {
      setMessage("پاک‌کردن وضعیت بازیابی ممکن نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }, [coordinator]);

  const retryPrepare = useCallback(async () => {
    setBusy(true);
    setMessage(null);
    try {
      await prepareRecovery();
    } finally {
      setBusy(false);
    }
  }, [prepareRecovery]);

  const resume = useCallback(async () => {
    if (!preparedRef.current) return;
    setBusy(true);
    setMessage(null);
    try {
      const restored = await coordinator.resume(preparedRef.current);
      if (!restored) {
        setMessage("صدا آماده نشد یا حساب کاربری تغییر کرده است. دوباره تلاش کنید یا بازیابی را رد کنید.");
        return;
      }
      preparedRef.current = null;
      setPrepared(null);
      await persistCurrent();
    } catch {
      setMessage("بازیابی پخش انجام نشد. می‌توانید دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }, [coordinator, persistCurrent]);

  return (
    <Modal visible={Boolean(prepared) || Boolean(message)} transparent animationType="fade" onRequestClose={() => void dismiss()}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityRole="alert">
          <Text style={styles.eyebrow}>NAVAYI · PLAYBACK RECOVERY</Text>
          <Text style={styles.title}>ادامه شنیدن؟</Text>
          <Text style={styles.body}>
            پخش قبلی شما به‌طور غیرمنتظره متوقف شده است. می‌توانید از همان موقعیت ادامه دهید.
          </Text>
          {message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null}
          {prepared ? (
            <Pressable accessibilityRole="button" accessibilityLabel="ادامه پخش قبلی" disabled={busy} onPress={() => void resume()} style={[styles.primary, busy && styles.disabled]}>
              <Text style={styles.primaryText}>{busy ? "در حال آماده‌سازی…" : "ادامه پخش"}</Text>
            </Pressable>
          ) : null}
          {!prepared && message ? (
            <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوباره برای بازیابی" disabled={busy} onPress={() => void retryPrepare()} style={[styles.primary, busy && styles.disabled]}>
              <Text style={styles.primaryText}>{busy ? "در حال بررسی…" : "دوباره بررسی کن"}</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" accessibilityLabel="رد بازیابی پخش" disabled={busy} onPress={() => void dismiss()} style={styles.secondary}>
            <Text style={styles.secondaryText}>فعلاً نه</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(2, 8, 18, 0.78)", alignItems: "center", justifyContent: "center", padding: 24 },
  dialog: { width: "100%", maxWidth: 420, borderRadius: 26, padding: 24, backgroundColor: COLORS.navy, borderWidth: 1, borderColor: COLORS.border },
  eyebrow: { color: COLORS.teal, fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  title: { color: COLORS.text, fontSize: 23, fontWeight: "800", marginTop: 13, textAlign: "right" },
  body: { color: COLORS.muted, fontSize: 14, lineHeight: 23, marginTop: 10, textAlign: "right" },
  error: { color: COLORS.danger, fontSize: 12, lineHeight: 19, marginTop: 12, textAlign: "right" },
  primary: { minHeight: 50, borderRadius: 16, marginTop: 22, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.teal },
  primaryText: { color: COLORS.ink, fontSize: 14, fontWeight: "800" },
  secondary: { minHeight: 48, borderRadius: 16, marginTop: 8, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  secondaryText: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  disabled: { opacity: 0.55 },
});
