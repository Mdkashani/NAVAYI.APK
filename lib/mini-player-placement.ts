/** Where the persistent Mini Player sits for a route.
 * "tabs": above the floating tab bar; "bottom": no tab bar; "hidden": immersive or full-screen routes. */
export type MiniPlayerPlacement = "tabs" | "bottom" | "hidden";

const TAB_ROUTES = new Set(["/", "/explore", "/create", "/library", "/profile"]);
const PLAIN_ROUTES = new Set(["/vip", "/settings"]);

export function miniPlayerPlacement(pathname: string): MiniPlayerPlacement {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (TAB_ROUTES.has(path)) return "tabs";
  if (PLAIN_ROUTES.has(path)) return "bottom";
  return "hidden"; // /player, /sleep, /voice, /memory (POV), oauth, dev
}
