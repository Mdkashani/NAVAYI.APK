import AsyncStorage from "@react-native-async-storage/async-storage";

import type { BackendMode } from "./types";

const BACKEND_MODE_OVERRIDE_KEY = "navayi.backend.mode.override";

export async function getBackendModeOverride(): Promise<BackendMode | null> {
  const value = await AsyncStorage.getItem(BACKEND_MODE_OVERRIDE_KEY);
  return value === "auto" || value === "global" || value === "regional" ? value : null;
}

export async function setBackendModeOverride(mode: BackendMode | null): Promise<void> {
  if (!mode || mode === "auto") {
    await AsyncStorage.removeItem(BACKEND_MODE_OVERRIDE_KEY);
    return;
  }
  await AsyncStorage.setItem(BACKEND_MODE_OVERRIDE_KEY, mode);
}
