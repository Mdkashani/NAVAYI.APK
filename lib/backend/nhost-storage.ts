import AsyncStorage from "@react-native-async-storage/async-storage";
import type { StoredSession, SessionStorageBackend } from "@nhost/nhost-js/session";

const STORAGE_KEY = "navayi.nhost.session";

/**
 * Nhost's SDK expects synchronous get/set methods. We keep a memory cache for
 * those calls and mirror writes to AsyncStorage for persistence between runs.
 */
export class NhostReactNativeStorage implements SessionStorageBackend {
  private cached: StoredSession | null = null;
  private hydrated = false;

  get(): StoredSession | null {
    return this.cached;
  }

  set(value: StoredSession): void {
    this.cached = value;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  }

  remove(): void {
    this.cached = null;
    void AsyncStorage.removeItem(STORAGE_KEY);
  }

  async hydrate(): Promise<void> {
    if (this.hydrated) return;
    this.hydrated = true;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) this.cached = JSON.parse(raw) as StoredSession;
    } catch {
      // A corrupted or unavailable local session must not block app startup.
      this.cached = null;
    }
  }
}

let sharedStorage: NhostReactNativeStorage | null = null;

export function getNhostStorage(): NhostReactNativeStorage {
  if (!sharedStorage) sharedStorage = new NhostReactNativeStorage();
  return sharedStorage;
}

export async function hydrateNhostStorage(): Promise<NhostReactNativeStorage> {
  const storage = getNhostStorage();
  await storage.hydrate();
  return storage;
}
