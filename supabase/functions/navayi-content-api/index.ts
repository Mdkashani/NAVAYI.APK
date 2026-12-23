import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const fail = (message: string, status: number) => json({ error: message }, status);
const isUuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
async function signed(client: SupabaseClient<any, any, any>, bucket: string, path: string | null) {
  if (!path) return null;
  const { data, error } = await client.storage.from(bucket).createSignedUrl(path, 3600);
  return error ? null : data.signedUrl;
}
async function present(client: SupabaseClient<any, any, any>, row: Record<string, any>) {
  const [audioUrl, artworkUrl] = await Promise.all([signed(client, "navayi-audio", row.storage_path), signed(client, "navayi-artwork", row.artwork_path)]);
  return { id: row.library_item_id ?? row.id, contentId: row.id, title: row.title, subtitle: row.subtitle, description: row.description, kind: row.kind,
    audioUrl, artworkUrl, mimeType: row.mime_type, durationSeconds: row.duration_seconds,
    ...(row.is_favorite === undefined ? {} : { isFavorite: row.is_favorite }),
    ...(row.position_seconds === undefined ? {} : { positionSeconds: row.position_seconds }),
    ...(row.updated_at === undefined ? {} : { updatedAt: row.updated_at }),
    ...(Array.isArray(row.analysis_timeline) ? { analysisTimeline: row.analysis_timeline.slice(0, 10000) } : {}) };
}
async function currentUser(client: SupabaseClient<any, any, any>) {
  const { data, error } = await client.auth.getUser();
  return error ? null : data.user;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const base = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_ANON_KEY");
  if (!base || !key) return fail("Supabase function is not configured", 503);
  const client = createClient(base, key, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const url = new URL(req.url);
  const marker = "/navayi-content-api", markerIndex = url.pathname.indexOf(marker);
  const path = markerIndex >= 0 ? url.pathname.slice(markerIndex + marker.length) : url.pathname;
  const parts = path.split("/").filter(Boolean);
  if (parts[0] !== "api") return fail("Not found", 404);
  try {
    if (parts[1] === "content" && parts[2] === "mine" && req.method === "GET") {
      const user = await currentUser(client);
      if (!user) return fail("Authentication required", 401);
      const { data, error } = await client.from("audio_contents").select("*").eq("created_by", user.id).eq("is_published", true).order("created_at", { ascending: false }).limit(100);
      if (error) return fail("Content service unavailable", 503);
      return json(await Promise.all((data ?? []).map((row) => present(client, row))));
    }
    if (parts[1] === "content" || parts[1] === "soundscapes") {
      const soundscapesOnly = parts[1] === "soundscapes";
      if (parts.length === 3 && req.method === "GET") {
        const { data, error } = await client.from("audio_contents").select("*").eq("is_published", true).eq("id", parts[2]).maybeSingle();
        if (error) return fail("Content service unavailable", 503);
        if (!data || (soundscapesOnly && data.kind !== "soundscape")) return fail("Content not found", 404);
        return json(await present(client, data));
      }
      if (parts.length === 2 && (req.method === "GET" || req.method === "POST")) {
        const input = req.method === "POST" ? await req.json().catch(() => ({})) : Object.fromEntries(url.searchParams.entries());
        const kind = soundscapesOnly ? "soundscape" : input.kind;
        if (kind && !["story", "soundscape", "meditation", "voice"].includes(kind)) return fail("Unsupported content kind", 400);
        const limit = input.limit === undefined ? 40 : Number(input.limit);
        if (!Number.isInteger(limit) || limit < 1 || limit > 100) return fail("Content limit must be between 1 and 100", 400);
        let query = client.from("audio_contents").select("*").eq("is_published", true).order("created_at", { ascending: false }).limit(limit);
        if (kind) query = query.eq("kind", kind);
        const { data, error } = await query;
        if (error) return fail("Content service unavailable", 503);
        return json(await Promise.all((data ?? []).map((row) => present(client, row))));
      }
    }
    if (parts[1] === "library") {
      const user = await currentUser(client);
      if (!user) return fail("Authentication required", 401);
      if (parts.length === 2 && req.method === "GET") {
        const { data, error } = await client.from("audio_library_items").select("id, is_favorite, content:audio_contents(*)").order("created_at", { ascending: false });
        if (error) return fail("Library service unavailable", 503);
        const rows = (data ?? []).flatMap((entry: any) => entry.content ? [{ ...entry.content, library_item_id: entry.id, is_favorite: entry.is_favorite }] : []);
        return json(await Promise.all(rows.map((row) => present(client, row))));
      }
      if (parts.length === 2 && req.method === "POST") {
        const input = await req.json().catch(() => ({}));
        if (!isUuid(input.contentId)) return fail("Content ID is invalid", 400);
        const { data: existing, error: lookupError } = await client.from("audio_library_items").select("id, content_id")
          .eq("user_id", user.id).eq("content_id", input.contentId).maybeSingle();
        if (lookupError) return fail("Library service unavailable", 503);
        if (existing) return json({ id: existing.id, contentId: existing.content_id });
        const { data, error } = await client.from("audio_library_items").insert({ user_id: user.id, content_id: input.contentId }).select("id, content_id").single();
        if (error) return fail("Published content could not be added", 404);
        return json({ id: data.id, contentId: data.content_id }, 201);
      }
      if (parts.length === 3 && req.method === "PATCH") {
        if (!isUuid(parts[2])) return fail("Library item ID is invalid", 400);
        const input = await req.json().catch(() => ({}));
        if (typeof input.isFavorite !== "boolean") return fail("isFavorite must be a boolean", 400);
        const { data, error } = await client.from("audio_library_items").update({ is_favorite: input.isFavorite }).eq("id", parts[2]).select("id, is_favorite").maybeSingle();
        if (error) return fail("Library item could not be updated", 503);
        if (!data) return fail("Library item not found", 404);
        return json({ id: data.id, isFavorite: data.is_favorite });
      }
      if (parts.length === 3 && req.method === "DELETE") {
        if (!isUuid(parts[2])) return fail("Library item ID is invalid", 400);
        const { error } = await client.from("audio_library_items").delete().eq("id", parts[2]);
        if (error) return fail("Library item could not be removed", 503);
        return new Response(null, { status: 204, headers: cors });
      }
    }
    if (parts[1] === "history") {
      const user = await currentUser(client);
      if (!user) return fail("Authentication required", 401);
      if (parts.length === 2 && req.method === "GET") {
        const { data, error } = await client.from("listening_history").select("position_seconds, updated_at, content:audio_contents(*)").order("updated_at", { ascending: false }).limit(100);
        if (error) return fail("History service unavailable", 503);
        const rows = (data ?? []).flatMap((entry: any) => entry.content ? [{ ...entry.content, position_seconds: entry.position_seconds, updated_at: entry.updated_at }] : []);
        return json(await Promise.all(rows.map((row) => present(client, row))));
      }
      if (parts.length === 2 && req.method === "POST") {
        const input = await req.json().catch(() => ({}));
        if (!isUuid(input.contentId)) return fail("Content ID is invalid", 400);
        const positionSeconds = input.positionSeconds === undefined ? 0 : input.positionSeconds;
        if (!Number.isInteger(positionSeconds) || positionSeconds < 0 || positionSeconds > 86400) return fail("Listening position must be between 0 and 86400 seconds", 400);
        const { data, error } = await client.from("listening_history").upsert({ user_id: user.id, content_id: input.contentId, position_seconds: positionSeconds, updated_at: new Date().toISOString() }, { onConflict: "user_id,content_id" }).select("content_id, position_seconds").single();
        if (error) return fail("History could not be saved", 503);
        return json({ contentId: data.content_id, positionSeconds: data.position_seconds }, 201);
      }
    }
    if (parts[1] === "memory") {
      const user = await currentUser(client);
      if (!user) return fail("Authentication required", 401);
      if (parts.length === 2 && req.method === "GET") {
        const { data, error } = await client.from("user_memories").select("id, title, body, created_at").order("created_at", { ascending: false }).limit(100);
        if (error) return fail("Memory service unavailable", 503);
        return json(data ?? []);
      }
      if (parts.length === 2 && req.method === "POST") {
        const input = await req.json().catch(() => ({}));
        const title = typeof input.title === "string" ? input.title.trim() : "";
        const body = typeof input.body === "string" ? input.body.trim() : "";
        if (!title || title.length > 180 || !body || body.length > 10000) return fail("Memory title/body is invalid", 400);
        const { data, error } = await client.from("user_memories").insert({ user_id: user.id, title, body }).select("id, title, body, created_at").single();
        if (error) return fail("Memory could not be saved", 503);
        return json(data, 201);
      }
      if (parts.length === 3 && req.method === "DELETE") {
        if (!isUuid(parts[2])) return fail("Memory ID is invalid", 400);
        const { error } = await client.from("user_memories").delete().eq("id", parts[2]);
        if (error) return fail("Memory could not be deleted", 503);
        return new Response(null, { status: 204, headers: cors });
      }
    }
    if (parts[1] === "profile" && parts[2] === "me") {
      const user = await currentUser(client);
      if (!user) return fail("Authentication required", 401);
      if (req.method === "GET") {
        const { data, error } = await client.from("profiles").select("id, display_name").eq("id", user.id).maybeSingle();
        if (error) return fail("Profile service unavailable", 503);
        return json({ id: user.id, email: user.email ?? null, displayName: data?.display_name ?? null, provider: "supabase" });
      }
      if (req.method === "PATCH") {
        const input = await req.json().catch(() => ({}));
        const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
        if (!displayName || displayName.length > 80) return fail("Display name must contain 1 to 80 characters", 400);
        const { error } = await client.from("profiles").upsert({ id: user.id, display_name: displayName });
        if (error) return fail("Profile update failed", 503);
        return json({ id: user.id, email: user.email ?? null, displayName, provider: "supabase" });
      }
    }
    return fail("Not found", 404);
  } catch { return fail("Domain service unavailable", 503); }
});
