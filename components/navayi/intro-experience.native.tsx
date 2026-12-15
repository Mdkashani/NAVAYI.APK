import { useEffect, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";

import introGif from "@/assets/intro/navayi-intro.gif";
import introAudio from "@/assets/audio/1000006329.mp3";

const INTRO_DURATION_MS = 19_000;
const FADE_OUT_MS = 700;

export function IntroExperience({ onFinish }: { onFinish: () => void }) {
  const player = useAudioPlayer(introAudio, { updateInterval: 100 });
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let finishTimer: ReturnType<typeof setTimeout> | undefined;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;

    const start = async () => {
      try {
        await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" });
      } catch {
        // Audio mode is best-effort; the visual intro should still complete.
      }
      player.play();

      fadeTimer = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: FADE_OUT_MS,
          useNativeDriver: true,
        }).start();
      }, INTRO_DURATION_MS - FADE_OUT_MS);

      finishTimer = setTimeout(() => {
        player.pause();
        onFinish();
      }, INTRO_DURATION_MS);
    };

    void start();
    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
      if (finishTimer) clearTimeout(finishTimer);
      player.pause();
    };
  }, [onFinish, opacity, player]);

  return (
    <Animated.View style={[styles.overlay, { opacity }]} accessibilityLabel="NAVAYI introduction">
      <View style={styles.frame}>
        <Image source={introGif} style={styles.gif} contentFit="contain" transition={0} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    elevation: 100,
    backgroundColor: "#F4F0E8",
  },
  frame: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  gif: {
    width: "100%",
    height: "100%",
  },
});
