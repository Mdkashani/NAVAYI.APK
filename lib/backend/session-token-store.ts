export type SessionTokenStorage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

/** Small storage adapter so native secure storage and web session storage share one contract. */
export function createSessionTokenStore(storage: SessionTokenStorage, key: string) {
  return {
    async get(): Promise<string | null> {
      const value = await storage.getItem(key);
      const token = value?.trim();
      return token ? token : null;
    },
    async set(value: string): Promise<void> {
      const token = value.trim();
      if (!token) throw new Error("A non-empty session token is required");
      await storage.setItem(key, token);
    },
    async clear(): Promise<void> {
      await storage.removeItem(key);
    },
  };
}
