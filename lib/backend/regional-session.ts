import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { createSessionTokenStore } from "./session-token-store";

const REGIONAL_ACCESS_TOKEN_KEY = "navayi.regional.access-token";

let webSessionToken: string | null = null;

const webMemoryStorage = {
  getItem: async () => webSessionToken,
  setItem: async (_key: string, value: string) => { webSessionToken = value; },
  removeItem: async () => { webSessionToken = null; },
};

const storage = Platform.OS === "web"
  ? webMemoryStorage
  : {
      getItem: SecureStore.getItemAsync,
      setItem: SecureStore.setItemAsync,
      removeItem: SecureStore.deleteItemAsync,
    };

/**
 * Regional API tokens are kept in native secure storage.
 * Web keeps the token in memory only; it is not written to localStorage.
 */
export const regionalSessionTokens = createSessionTokenStore(storage, REGIONAL_ACCESS_TOKEN_KEY);
