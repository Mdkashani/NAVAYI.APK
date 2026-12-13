export type BackendMode = "auto" | "global" | "regional";
export type BackendRegion = "global" | "regional";
export type BackendProvider = "supabase" | "regional-api";

export type BackendRequestInit = RequestInit & {
  accessToken?: string;
};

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
