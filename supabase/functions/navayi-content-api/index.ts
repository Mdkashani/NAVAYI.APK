import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";
import { extractAuthenticatedUserToken, isAllowedSupabaseApiKey } from "./bearer-token.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const fail = (message: string, status: number) => json({ error: message }, status);
const isUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

async function signed(client: SupabaseClient<any, any, any>, bucket: string, path: string | null) {
  if (!path) return null;
  const { data, error } = await client.storage.from(bucket).createSignedUrl(path, 3600);
  return error ? null : data.signedUrl;
}
async function presentAudio(client: SupabaseClient<any, any, any>, row: Record<string, any>) {
  const [audioUrl, artworkUrl] = await Promise.all([
    signed(client, "navayi-audio", row.storage_path),
    signed(client, "navayi-artwork", row.artwork_path),
  ]);
  return {
    id: row.library_item_id ?? row.id, contentId: row.id, title: row.title, subtitle: row.subtitle ?? null,
    description: row.description ?? null, kind: row.kind, audioUrl, artworkUrl,
    mimeType: row.mime_type, durationSeconds: row.duration_seconds ?? null,
    ...(row.is_favorite === undefined ? {} : { isFavorite: row.is_favorite }),
    ...(row.position_seconds === undefined ? {} : { positionSeconds: row.position_seconds }),
    ...(row.updated_at === undefined ? {} : { updatedAt: row.updated_at }),
    ...(row.created_at === undefined ? {} : { createdAt: row.created_at }),
    ...(Array.isArray(row.analysis_timeline) ? { analysisTimeline: row.analysis_timeline.slice(0, 10000) } : {}),
  };
}
async function presentGenerated(client: SupabaseClient<any, any, any>, row: Record<string, any>) {
  const audioUrl = await signed(client, "navayi-private", row.audio_path);
  const type = String(row.content_type ?? "").toLowerCase();
  const kind = type.includes("story") ? "story" : type.includes("sleep") || type.includes("meditation") ? "meditation" : type.includes("ambient") || type.includes("soundscape") ? "soundscape" : "voice";
  return {
    id: row.library_item_id ?? row.id, contentId: row.id, title: row.title,
    subtitle: `Created · ${row.content_type}`, description: null, kind, audioUrl, artworkUrl: null,
    mimeType: "audio/mpeg", durationSeconds: null,
    ...(row.is_favorite === undefined ? {} : { isFavorite: row.is_favorite }),
    ...(row.position_seconds === undefined ? {} : { positionSeconds: row.position_seconds }),
    ...(row.updated_at === undefined ? {} : { updatedAt: row.updated_at }),
    ...(row.created_at === undefined ? {} : { createdAt: row.created_at }),
  };
}
async function currentUser(client: SupabaseClient<any, any, any>, accessToken: string | null) {
  if (!accessToken) return null;
  const { data, error } = await client.auth.getUser(accessToken);
  return error ? null : data.user;
}
async function findGenerated(client: SupabaseClient<any, any, any>, userId: string, id: string) {
  const { data, error } = await client.from("generated_contents").select("*").eq("id", id).eq("user_id", userId).eq("status", "audio_ready").not("audio_path", "is", null).maybeSingle();
  if (error) throw error;
  return data;
}

function getAllowedApiKeys(): string[] {
  const keys = new Set<string>();
  const publishableKeysJson = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (publishableKeysJson) {
    try {
      const parsed = JSON.parse(publishableKeysJson) as Record<string, unknown>;
      Object.values(parsed).forEach((value) => {
        if (typeof value === "string" && value.startsWith("sb_publishable_")) keys.add(value);
      });
    } catch {
      // Ignore malformed optional key configuration; the legacy key may still be active.
    }
  }
  const legacyAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacyAnonKey) keys.add(legacyAnonKey);
  return [...keys];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const base = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_ANON_KEY");
  if (!base || !key) return fail("Supabase function is not configured", 503);
  if (!isAllowedSupabaseApiKey(req.headers.get("apikey"), getAllowedApiKeys())) return fail("Invalid API key", 401);
  const userAccessToken = extractAuthenticatedUserToken(req.headers.get("Authorization"));
  const client = createClient(base, key, { global: { headers: userAccessToken ? { Authorization: `Bearer ${userAccessToken}` } : {} } });
  const url = new URL(req.url);
  const marker = "/navayi-content-api", markerIndex = url.pathname.indexOf(marker);
  const path = markerIndex >= 0 ? url.pathname.slice(markerIndex + marker.length) : url.pathname;
  const parts = path.split("/").filter(Boolean);
  if (parts[0] !== "api") return fail("Not found", 404);

  try {
    if ((parts[1] === "content" || parts[1] === "soundscapes") && parts[2] === "mine" && req.method === "GET") {
      const user = await currentUser(client, userAccessToken);
      if (!user) return fail("Authentication required", 401);
      const [audioResult, generatedResult] = await Promise.all([
        client.from("audio_contents").select("*").eq("created_by", user.id).eq("is_published", true).order("created_at", { ascending: false }).limit(100),
        client.from("generated_contents").select("*").eq("user_id", user.id).eq("status", "audio_ready").not("audio_path", "is", null).order("created_at", { ascending: false }).limit(100),
      ]);
      if (audioResult.error || generatedResult.error) return fail("Content service unavailable", 503);
      const rows = [
        ...await Promise.all((audioResult.data ?? []).map((row) => presentAudio(client, row))),
        ...await Promise.all((generatedResult.data ?? []).map((row) => presentGenerated(client, row))),
      ];
      return json(rows.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))).slice(0, 100));
    }

    if (parts[1] === "content" || parts[1] === "soundscapes") {
      const soundscapesOnly = parts[1] === "soundscapes";
      if (parts.length === 3 && req.method === "GET") {
        const { data, error } = await client.from("audio_contents").select("*").eq("is_published", true).eq("id", parts[2]).maybeSingle();
        if (error) return fail("Content service unavailable", 503);
        if (!data || (soundscapesOnly && data.kind !== "soundscape")) return fail("Content not found", 404);
        return json(await presentAudio(client, data));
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
        return json(await Promise.all((data ?? []).map((row) => presentAudio(client, row))));
      }
    }

    if (parts[1] === "library") {
      const user = await currentUser(client, userAccessToken);
      if (!user) return fail("Authentication required", 401);
      if (parts.length === 2 && req.method === "GET") {
        const [audioItems, generatedItems] = await Promise.all([
          client.from("audio_library_items").select("id, is_favorite, created_at, content:audio_contents(*)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
          client.from("library_items").select("id, content_id, content_type, is_favorite, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
        ]);
        if (audioItems.error || generatedItems.error) return fail("Library service unavailable", 503);
        const audioRows = (audioItems.data ?? []).flatMap((entry: any) => entry.content ? [{ ...entry.content, library_item_id: entry.id, is_favorite: entry.is_favorite }] : []);
        const generatedIds = (generatedItems.data ?? []).map((entry: any) => entry.content_id).filter((id: string) => isUuid(id));
        const generated = generatedIds.length
          ? await client.from("generated_contents").select("*").eq("user_id", user.id).in("id", generatedIds)
          : { data: [], error: null };
        if (generated.error) return fail("Library service unavailable", 503);
        const generatedById = new Map((generated.data ?? []).map((row: any) => [row.id, row]));
        const generatedRows = (generatedItems.data ?? []).flatMap((entry: any) => {
          const row = generatedById.get(entry.content_id);
          return row && row.status === "audio_ready" && row.audio_path ? [{ ...row, library_item_id: entry.id, is_favorite: entry.is_favorite, created_at: entry.created_at }] : [];
        });
        const rows = [
          ...await Promise.all(audioRows.map((row) => presentAudio(client, row))),
          ...await Promise.all(generatedRows.map((row) => presentGenerated(client, row))),
        ];
        return json(rows.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))).slice(0, 100));
      }
      if (parts.length === 2 && req.method === "POST") {
        const input = await req.json().catch(() => ({}));
        if (!isUuid(input.contentId)) return fail("Content ID is invalid", 400);
        const { data: audio, error: audioLookupError } = await client.from("audio_contents").select("id").eq("id", input.contentId).eq("is_published", true).maybeSingle();
        if (audioLookupError) return fail("Library service unavailable", 503);
        if (audio) {
          const { data: existing, error: lookupError } = await client.from("audio_library_items").select("id, content_id").eq("user_id", user.id).eq("content_id", input.contentId).maybeSingle();
          if (lookupError) return fail("Library service unavailable", 503);
          if (existing) return json({ id: existing.id, contentId: existing.content_id });
          const { data, error } = await client.from("audio_library_items").insert({ user_id: user.id, content_id: input.contentId }).select("id, content_id").single();
          if (error) return fail("Published content could not be added", 404);
          return json({ id: data.id, contentId: data.content_id }, 201);
        }
        const generated = await findGenerated(client, user.id, input.contentId);
        if (!generated) return fail("Published or generated audio not found", 404);
        const { data: existing, error: lookupError } = await client.from("library_items").select("id, content_id").eq("user_id", user.id).eq("content_id", input.contentId).eq("content_type", generated.content_type).maybeSingle();
        if (lookupError) return fail("Library service unavailable", 503);
        if (existing) return json({ id: existing.id, contentId: existing.content_id });
        const { data, error } = await client.from("library_items").insert({ user_id: user.id, content_id: input.contentId, content_type: generated.content_type }).select("id, content_id").single();
        if (error) return fail("Generated audio could not be added", 503);
        return json({ id: data.id, contentId: data.content_id }, 201);
      }
      if (parts.length === 3 && req.method === "PATCH") {
        if (!isUuid(parts[2])) return fail("Library item ID is invalid", 400);
        const input = await req.json().catch(() => ({}));
        if (typeof input.isFavorite !== "boolean") return fail("isFavorite must be a boolean", 400);
        const audio = await client.from("audio_library_items").update({ is_favorite: input.isFavorite }).eq("id", parts[2]).eq("user_id", user.id).select("id, is_favorite").maybeSingle();
        if (audio.error) return fail("Library item could not be updated", 503);
        if (audio.data) return json({ id: audio.data.id, isFavorite: audio.data.is_favorite });
        const generated = await client.from("library_items").update({ is_favorite: input.isFavorite }).eq("id", parts[2]).eq("user_id", user.id).select("id, is_favorite").maybeSingle();
        if (generated.error) return fail("Library item could not be updated", 503);
        if (!generated.data) return fail("Library item not found", 404);
        return json({ id: generated.data.id, isFavorite: generated.data.is_favorite });
      }
      if (parts.length === 3 && req.method === "DELETE") {
        if (!isUuid(parts[2])) return fail("Library item ID is invalid", 400);
        const [audio, generated] = await Promise.all([
          client.from("audio_library_items").delete().eq("id", parts[2]).eq("user_id", user.id),
          client.from("library_items").delete().eq("id", parts[2]).eq("user_id", user.id),
        ]);
        if (audio.error || generated.error) return fail("Library item could not be removed", 503);
        return new Response(null, { status: 204, headers: cors });
      }
    }

    if (parts[1] === "history") {
      const user = await currentUser(client, userAccessToken);
      if (!user) return fail("Authentication required", 401);
      if (parts.length === 2 && req.method === "GET") {
        const { data, error } = await client.from("listening_history").select("content_id, content_type, position_seconds, updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(100);
        if (error) return fail("History service unavailable", 503);
        const audioIds = (data ?? []).filter((row: any) => row.content_type === "audio").map((row: any) => row.content_id);
        const generatedIds = (data ?? []).filter((row: any) => row.content_type === "generated").map((row: any) => row.content_id);
        const [audio, generated] = await Promise.all([
          audioIds.length ? client.from("audio_contents").select("*").eq("is_published", true).in("id", audioIds) : { data: [], error: null },
          generatedIds.length ? client.from("generated_contents").select("*").eq("user_id", user.id).eq("status", "audio_ready").not("audio_path", "is", null).in("id", generatedIds) : { data: [], error: null },
        ]);
        if (audio.error || generated.error) return fail("History service unavailable", 503);
        const audioById = new Map((audio.data ?? []).map((row: any) => [row.id, row]));
        const generatedById = new Map((generated.data ?? []).map((row: any) => [row.id, row]));
        const rows = (data ?? []).flatMap((entry: any) => {
          const row = entry.content_type === "audio" ? audioById.get(entry.content_id) : generatedById.get(entry.content_id);
          return row ? [{ ...row, position_seconds: entry.position_seconds, updated_at: entry.updated_at }] : [];
        });
        const presented = await Promise.all(rows.map((row: any) => row.storage_path ? presentAudio(client, row) : presentGenerated(client, row)));
        return json(presented);
      }
      if (parts.length === 2 && req.method === "POST") {
        const input = await req.json().catch(() => ({}));
        if (!isUuid(input.contentId)) return fail("Content ID is invalid", 400);
        const positionSeconds = input.positionSeconds === undefined ? 0 : input.positionSeconds;
        if (!Number.isInteger(positionSeconds) || positionSeconds < 0 || positionSeconds > 86400) return fail("Listening position must be between 0 and 86400 seconds", 400);
        const { data: audio, error: audioLookupError } = await client.from("audio_contents").select("id").eq("id", input.contentId).eq("is_published", true).maybeSingle();
        if (audioLookupError) return fail("History service unavailable", 503);
        const contentType = audio ? "audio" : "generated";
        if (!audio && !await findGenerated(client, user.id, input.contentId)) return fail("Audio content not found", 404);
        const { data, error } = await client.from("listening_history").upsert({
          user_id: user.id, content_id: input.contentId, content_type: contentType,
          position_seconds: positionSeconds, updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,content_id,content_type" }).select("content_id, position_seconds").single();
        if (error) return fail("History could not be saved", 503);
        return json({ contentId: data.content_id, positionSeconds: data.position_seconds }, 201);
      }
    }

    if (parts[1] === "memory") {
      const user = await currentUser(client, userAccessToken);
      if (!user) return fail("Authentication required", 401);
      if (parts.length === 2 && req.method === "GET") {
        const { data, error } = await client.from("memory_entries").select("id, title, note, mood, tags, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
        if (error) return fail("Memory service unavailable", 503);
        return json((data ?? []).map((row) => ({ id: row.id, title: row.title, body: row.note, mood: row.mood, tags: row.tags, createdAt: row.created_at })));
      }
      if (parts.length === 2 && req.method === "POST") {
        const input = await req.json().catch(() => ({}));
        const title = typeof input.title === "string" ? input.title.trim() : "";
        const body = typeof input.body === "string" ? input.body.trim() : "";
        if (!title || title.length > 120 || !body || body.length > 5000) return fail("Memory title/body is invalid", 400);
        const { data, error } = await client.from("memory_entries").insert({ user_id: user.id, title, note: body }).select("id, title, note, mood, tags, created_at").single();
        if (error) return fail("Memory could not be saved", 503);
        return json({ id: data.id, title: data.title, body: data.note, mood: data.mood, tags: data.tags, createdAt: data.created_at }, 201);
      }
      if (parts.length === 3 && req.method === "DELETE") {
        if (!isUuid(parts[2])) return fail("Memory ID is invalid", 400);
        const { error } = await client.from("memory_entries").delete().eq("id", parts[2]).eq("user_id", user.id);
        if (error) return fail("Memory could not be deleted", 503);
        return new Response(null, { status: 204, headers: cors });
      }
    }

    if (parts[1] === "profile" && parts[2] === "me") {
      const user = await currentUser(client, userAccessToken);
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
  } catch {
    return fail("Domain service unavailable", 503);
  }
});
