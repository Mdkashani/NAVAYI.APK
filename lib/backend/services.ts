import type { AuthRepository, BackendClient, BackendSession, BackendUser } from "./types";

export type EntityId = string;
export type EntityRecord = { id: EntityId; [key: string]: unknown };

export interface ProfileService {
  getCurrent(): Promise<BackendUser | null>;
  update(input: Record<string, unknown>): Promise<BackendUser>;
}
export interface ContentService {
  list(input?: Record<string, unknown>): Promise<EntityRecord[]>;
  listMine(): Promise<EntityRecord[]>;
  get(id: EntityId): Promise<EntityRecord | null>;
}
export interface LibraryService {
  list(): Promise<EntityRecord[]>;
  add(contentId: EntityId): Promise<EntityRecord>;
  setFavorite(itemId: EntityId, isFavorite: boolean): Promise<EntityRecord>;
  remove(itemId: EntityId): Promise<void>;
}
export interface VoiceService {
  list(): Promise<EntityRecord[]>;
  create(input: Record<string, unknown>): Promise<EntityRecord>;
  remove(id: EntityId): Promise<void>;
}
export interface AvatarService {
  getCurrent(): Promise<EntityRecord | null>;
  update(input: Record<string, unknown>): Promise<EntityRecord>;
}
export interface CharacterService {
  list(): Promise<EntityRecord[]>;
  get(id: EntityId): Promise<EntityRecord | null>;
  save(input: Record<string, unknown>): Promise<EntityRecord>;
}
export interface SubscriptionService {
  getCurrent(): Promise<EntityRecord | null>;
  listPlans(): Promise<EntityRecord[]>;
}
export interface ConversationService {
  list(): Promise<EntityRecord[]>;
  create(input: Record<string, unknown>): Promise<EntityRecord>;
  get(id: EntityId): Promise<EntityRecord | null>;
}
export interface HistoryService {
  list(): Promise<EntityRecord[]>;
  record(contentId: EntityId, positionSeconds?: number): Promise<void>;
}
export interface MemoryService {
  list(): Promise<EntityRecord[]>;
  create(input: Record<string, unknown>): Promise<EntityRecord>;
  remove(id: EntityId): Promise<void>;
}
export interface SoundscapeService {
  list(input?: Record<string, unknown>): Promise<EntityRecord[]>;
  get(id: EntityId): Promise<EntityRecord | null>;
}
export interface BackendServices {
  auth: AuthRepository;
  profile: ProfileService;
  content: ContentService;
  library: LibraryService;
  history: HistoryService;
  voice: VoiceService;
  avatar: AvatarService;
  character: CharacterService;
  subscription: SubscriptionService;
  conversation: ConversationService;
  memory: MemoryService;
  soundscape: SoundscapeService;
}

export function createBackendServices(client: BackendClient, auth: AuthRepository): BackendServices {
  const request = client.request.bind(client);
  const list = (path: string, input?: Record<string, unknown>) =>
    input
      ? request<EntityRecord[]>(path, { method: "POST", body: JSON.stringify(input) })
      : request<EntityRecord[]>(path);
  const get = (path: string, id: string) => request<EntityRecord | null>(`${path}/${encodeURIComponent(id)}`);
  const create = (path: string, input: Record<string, unknown>) =>
    request<EntityRecord>(path, { method: "POST", body: JSON.stringify(input) });
  const remove = (path: string, id: string) =>
    request<void>(`${path}/${encodeURIComponent(id)}`, { method: "DELETE" });

  return {
    auth,
    profile: {
      getCurrent: () => request<BackendUser | null>("/api/profile/me"),
      update: (input) => request<BackendUser>("/api/profile/me", { method: "PATCH", body: JSON.stringify(input) }),
    },
    content: { list: (input) => list("/api/content", input), listMine: () => request<EntityRecord[]>("/api/content/mine"), get: (id) => get("/api/content", id) },
    library: {
      list: () => list("/api/library"),
      add: (contentId) => create("/api/library", { contentId }),
      setFavorite: (id, isFavorite) => request<EntityRecord>(`/api/library/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ isFavorite }) }),
      remove: (id) => remove("/api/library", id),
    },
    history: {
      list: () => request<EntityRecord[]>("/api/history"),
      record: async (contentId, positionSeconds = 0) => { await create("/api/history", { contentId, positionSeconds }); },
    },
    voice: {
      list: () => list("/api/voice"),
      create: (input) => create("/api/voice", input),
      remove: (id) => remove("/api/voice", id),
    },
    avatar: {
      getCurrent: () => request<EntityRecord | null>("/api/avatar/me"),
      update: (input) => request<EntityRecord>("/api/avatar/me", { method: "PUT", body: JSON.stringify(input) }),
    },
    character: {
      list: () => list("/api/characters"),
      get: (id) => get("/api/characters", id),
      save: (input) => create("/api/characters", input),
    },
    subscription: {
      getCurrent: () => request<EntityRecord | null>("/api/subscription/me"),
      listPlans: () => list("/api/subscription/plans"),
    },
    conversation: {
      list: () => list("/api/conversations"),
      create: (input) => create("/api/conversations", input),
      get: (id) => get("/api/conversations", id),
    },
    memory: {
      list: () => list("/api/memory"),
      create: (input) => create("/api/memory", input),
      remove: (id) => remove("/api/memory", id),
    },
    soundscape: { list: (input) => list("/api/soundscapes", input), get: (id) => get("/api/soundscapes", id) },
  };
}

export type { BackendSession };
