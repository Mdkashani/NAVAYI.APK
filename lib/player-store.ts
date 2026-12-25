import { useSyncExternalStore } from "react";

/** Global playback state shared by the Player screen and the persistent Mini Player.
 * NOTE: this is UI state only; real audio playback is not wired yet. */
export type NowPlaying = { title: string; subtitle: string };
export type PlayerState = { current: NowPlaying | null; playing: boolean };

let state: PlayerState = { current: null, playing: false };
const listeners = new Set<() => void>();

const set = (next: PlayerState) => {
  state = next;
  listeners.forEach((l) => l());
};

export const getPlayerState = () => state;

/** Start (or switch to) an item. Same item keeps its playing state unless forced. */
export function startPlayback(item: NowPlaying) {
  const same = state.current?.title === item.title;
  set({ current: item, playing: same ? state.playing : true });
}

export function setPlaying(playing: boolean) {
  if (!state.current) return;
  set({ ...state, playing });
}

export function togglePlaying() {
  setPlaying(!state.playing);
}

export function stopPlayback() {
  set({ current: null, playing: false });
}

export function resetPlayerForTests() {
  state = { current: null, playing: false };
  listeners.clear();
}

export function usePlayerState(): PlayerState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getPlayerState,
    getPlayerState,
  );
}
