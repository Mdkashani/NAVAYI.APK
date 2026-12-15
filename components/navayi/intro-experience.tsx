import { useEffect, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { Image } from "expo-image";

import introGif from "@/assets/intro/navayi-intro.gif";

const INTRO_DURATION_MS = 19_000;
const FADE_OUT_MS = 700;

export function IntroExperience({ onFinish }: { onFinish: () => void }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_OUT_MS,
        useNativeDriver: false,
      }).start();
    }, INTRO_DURATION_MS - FADE_OUT_MS);
    const finishTimer = setTimeout(onFinish, INTRO_DURATION_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish, opacity]);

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
