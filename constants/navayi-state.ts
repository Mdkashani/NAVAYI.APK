import { useSyncExternalStore } from "react";

import { AUDIO_ITEMS, type AudioItem } from "@/constants/navayi";

export type CreatedAudio = AudioItem & { id: string; createdAt: string };

type NavayiState = {
  created: CreatedAudio[];
  saved: string[];
  history: string[];
};

let state: NavayiState = {
  created: [],
  saved: [],
  history: [AUDIO_ITEMS[0].title],
};
const listeners = new Set<() => void>();

const update = (next: NavayiState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export function addCreated(item: CreatedAudio) {
  update({ ...state, created: [item, ...state.created], history: [item.title, ...state.history.filter((title) => title !== item.title)].slice(0, 12) });
}

export function addHistory(title: string) {
  update({ ...state, history: [title, ...state.history.filter((item) => item !== title)].slice(0, 12) });
}

export function toggleSaved(title: string) {
  const saved = state.saved.includes(title) ? state.saved.filter((item) => item !== title) : [title, ...state.saved];
  update({ ...state, saved });
}

export function useNavayiStore() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}
