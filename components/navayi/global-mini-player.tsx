import { usePathname } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { miniPlayerPlacement } from "@/lib/mini-player-placement";
import { setPlaying, usePlayerState } from "@/lib/player-store";
import { MiniPlayer } from "./ui";

const TAB_BAR_HEIGHT = 66;

/** One Mini Player for the whole app, mounted in the root layout so it survives navigation. */
export function GlobalMiniPlayer() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { current, playing } = usePlayerState();
  const placement = miniPlayerPlacement(pathname);
  if (!current || placement === "hidden") return null;

  const bottomPadding = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 10);
  const tabBarOffset = (Platform.OS === "web" ? 10 : Math.max(insets.bottom, 8)) + TAB_BAR_HEIGHT + bottomPadding;
  const bottom = placement === "tabs" ? tabBarOffset + 8 : Math.max(insets.bottom, 12) + 8;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      <MiniPlayer title={current.title} subtitle={current.subtitle} playing={playing} onPlayingChange={setPlaying} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 12, right: 12 },
});
