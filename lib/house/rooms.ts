/** Room registry and screen-state resolver (Cloud-owned, pure logic, independent of PR #8/#9 files). */
export type RoomId = "library" | "create" | "sleep" | "explore" | "memory" | "voice" | "vip";
export type CameraKind = "normal" | "pov";

export type RoomDef = {
  id: RoomId;
  route: string;
  camera: CameraKind;
  /** Where Back / "return to house" goes. */
  backRoute: "/";
  /** Real data source this room depends on; null = none yet (mock/conceptual). */
  dataSource: "local-store" | "backend" | null;
};

export const ROOMS: readonly RoomDef[] = [
  { id: "library", route: "/library", camera: "normal", backRoute: "/", dataSource: "backend" },
  { id: "create", route: "/create", camera: "normal", backRoute: "/", dataSource: "local-store" },
  { id: "sleep", route: "/sleep", camera: "pov", backRoute: "/", dataSource: "local-store" },
  { id: "explore", route: "/explore", camera: "pov", backRoute: "/", dataSource: "backend" },
  { id: "memory", route: "/memory", camera: "pov", backRoute: "/", dataSource: null },
  { id: "voice", route: "/voice", camera: "pov", backRoute: "/", dataSource: null },
  { id: "vip", route: "/vip", camera: "normal", backRoute: "/", dataSource: null },
];

export type RoomDataInput<T> = { loading: boolean; error: string | null; items: readonly T[] | null };
export type RoomScreenState = "loading" | "error" | "empty" | "success";

/** Error wins over stale data only when there is no data to show; loading wins while nothing is loaded. */
export function resolveRoomState<T>(d: RoomDataInput<T>): RoomScreenState {
  const has = !!d.items && d.items.length > 0;
  if (d.loading && !has) return "loading";
  if (d.error && !has) return "error";
  if (!d.items || d.items.length === 0) return d.loading ? "loading" : "empty";
  return "success";
}

export const roomById = (id: RoomId): RoomDef => ROOMS.find((r) => r.id === id)!;
