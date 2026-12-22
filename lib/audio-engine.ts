import { createAudioPlaylist, setAudioModeAsync } from "expo-audio";
import { AudioEngineController, type PlaylistPort } from "./audio-engine-core";
function createRuntimePlaylist(): PlaylistPort {
  return createAudioPlaylist({ updateInterval: 750, loop: "none" }) as unknown as PlaylistPort;
}
export const audioEngine = new AudioEngineController(
  createRuntimePlaylist,
  () => setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "doNotMix" }),
);
