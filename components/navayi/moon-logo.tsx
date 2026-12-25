import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import logo from "@/assets/brand/navayi-logo.png";
import { COLORS } from "@/constants/navayi";
import { MOTION } from "./tokens";

/** Moon (Warm Cream disc, same colour as the intro background) holding the official logo.
 * The logo asset is a provisional crop of the intro video; replace with the clean official file. */
export function MoonLogo({ size = 148 }: { size?: number }) {
  const [settle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(settle, { toValue: 1, duration: MOTION.slow * 2, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    return () => settle.stopAnimation();
  }, [settle]);
  const inner = size * 0.74;
  return (
    <View style={[styles.wrap, { width: size, height: size }]} accessibilityRole="image" accessibilityLabel="Navayi logo in the moon">
      <View style={[styles.halo, { width: size * 1.5, height: size * 1.5, borderRadius: size * 0.75 }]} />
      <View style={[styles.moon, { width: size, height: size, borderRadius: size / 2 }]}>
        <Animated.View style={{ opacity: settle, transform: [{ scale: settle.interpolate({ inputRange: [0, 1], outputRange: [1.25, 1] }) }] }}>
          <Image source={logo} style={{ width: inner, height: inner, borderRadius: inner / 2 }} contentFit="cover" transition={0} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "center", alignItems: "center", justifyContent: "center" },
  halo: { position: "absolute", backgroundColor: "#EFE5D214" },
  moon: { backgroundColor: "#F4EBDD", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.gold },
});
