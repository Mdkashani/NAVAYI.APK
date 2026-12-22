export type BackendMode = "auto" | "global" | "regional";
export type BackendRegion = "global" | "regional";
export type BackendProvider = "supabase" | "regional-api";
export type BackendErrorCode = "TIMEOUT" | "ABORTED" | "OFFLINE" | "SESSION_EXPIRED" | "REQUEST_FAILED" | "INVALID_RESPONSE" | "UNAUTHORIZED" | "UNKNOWN";

export type BackendUser = {
  id: string;
  email: string | null;
  displayName: string | null;
  provider: BackendProvider;
  metadata?: Record<string, unknown>;
};
export type BackendSession = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  user: BackendUser;
};
export type AuthCredentials = { email: string; password: string };
export type AuthRepository = {
  readonly provider: BackendProvider;
  getSession(): Promise<BackendSession | null>;
  getCurrentUser(): Promise<BackendUser | null>;
  signIn(credentials: AuthCredentials): Promise<BackendSession>;
  signUp(credentials: AuthCredentials): Promise<BackendSession | null>;
  refreshSession(refreshToken?: string): Promise<BackendSession | null>;
  signOut(): Promise<void>;
};
export type BackendRequestInit = RequestInit & { accessToken?: string };
export type BackendHealth = {
  ok: boolean;
  provider: BackendProvider;
  region: BackendRegion;
  configured: boolean;
  checkedAt: string;
};
export type BackendClient = {
  readonly provider: BackendProvider;
  readonly region: BackendRegion;
  readonly baseUrl: string;
  readonly isConfigured: boolean;
  request<T>(path: string, init?: BackendRequestInit): Promise<T>;
  health(): Promise<BackendHealth>;
};
