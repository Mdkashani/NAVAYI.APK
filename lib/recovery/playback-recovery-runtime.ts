import AsyncStorage from "@react-native-async-storage/async-storage";
import { audioEngine } from "../audio-engine";
import { toPlayableTrack } from "../backend/audio-mapping";
import { getAppBackendServices } from "../backend/runtime";
import { createPlaybackRecoveryCoordinator } from "./playback-recovery-coordinator";

export const playbackRecovery = createPlaybackRecoveryCoordinator({
  storage: AsyncStorage,
  getCurrentUser: async () => (await getAppBackendServices()).auth.getCurrentUser(),
  getContent: async (id: string) => (await getAppBackendServices()).content.get(id),
  toTrack: toPlayableTrack,
  setQueue: (queue, autoplay) => audioEngine.setQueue(queue, autoplay),
  setVolume: (volume) => audioEngine.setVolume(volume),
  setRepeat: (mode) => audioEngine.setRepeat(mode),
  skipTo: (index) => audioEngine.skipTo(index),
  waitUntilReady: () => audioEngine.waitUntilReady(),
  seekTo: (seconds) => audioEngine.seekTo(seconds),
  play: () => audioEngine.play(),
});
