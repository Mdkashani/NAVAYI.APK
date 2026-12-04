import { withSupabase } from "npm:@supabase/server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}


async function reserveAiUsage(adminClient: any, userId: string) {
  const { data: vipRows } = await adminClient.from("vip_subscriptions")
    .select("id").eq("user_id", userId).eq("status", "active")
    .gt("expires_at", new Date().toISOString()).limit(1);
  const dailyLimit = (vipRows?.length ?? 0) > 0 ? 100 : 20;
  const { data: usageCount, error } = await adminClient.rpc(
    "reserve_navayi_ai_usage",
    { p_user_id: userId, p_daily_limit: dailyLimit },
  );
  return { dailyLimit, usageCount, error };
}


let googleTtsTokenCache: { token: string; expiresAt: number } | null = null;

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function pemToBytes(pem: string): Uint8Array {
  const clean = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
}

async function getGoogleTtsAccessToken(serviceAccountJson: string): Promise<{ token: string; projectId: string }> {
  const account = JSON.parse(serviceAccountJson);
  const projectId = String(account.project_id ?? "");
  const clientEmail = String(account.client_email ?? "");
  const privateKey = String(account.private_key ?? "");
  if (!projectId || !clientEmail || !privateKey) throw new Error("GEMINI_TTS_SERVICE_ACCOUNT_INVALID");
  if (googleTtsTokenCache && googleTtsTokenCache.expiresAt > Date.now() + 60000) {
    return { token: googleTtsTokenCache.token, projectId };
  }
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claims = base64Url(new TextEncoder().encode(JSON.stringify({
    iss: clientEmail, scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  })));
  const unsigned = header + "." + claims;
  const key = await crypto.subtle.importKey("pkcs8", pemToBytes(privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)));
  const assertion = unsigned + "." + base64Url(signature);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json();
  if (!response.ok || !data.access_token) throw new Error("GEMINI_TTS_AUTH_FAILED");
  googleTtsTokenCache = { token: String(data.access_token), expiresAt: Date.now() + Number(data.expires_in ?? 3600) * 1000 };
  return { token: googleTtsTokenCache.token, projectId };
}

function pcm16ToWav(pcm: Uint8Array, sampleRate: number, channels = 1): Uint8Array {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const write = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  write(0, "RIFF"); view.setUint32(4, 36 + pcm.length, true); write(8, "WAVE");
  write(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, channels, true); view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * 2, true); view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true); write(36, "data"); view.setUint32(40, pcm.length, true);
  const output = new Uint8Array(44 + pcm.length);
  output.set(new Uint8Array(header), 0); output.set(pcm, 44);
  return output;
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  try {
    const claims = ctx.userClaims as Record<string, unknown> | undefined;
    const userId = String(claims?.sub ?? claims?.id ?? "");
    if (!userId) return json({ error: "AUTH_REQUIRED" }, 401);

    const appMetadata = claims?.app_metadata as Record<string, unknown> | undefined;
    const admin = appMetadata?.role === "admin";
    const adminClient = ctx.supabaseAdmin;
    const body = await req.json();
    const action = String(body?.action ?? "");

    if (action === "assistant") {
      const apiKey = Deno.env.get("OPENROUTER_API_KEY") ?? "";
      if (!apiKey) return json({ error: "AI_NOT_CONFIGURED" }, 503);
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (messages.length === 0 || messages.length > 20) return json({ error: "INVALID_MESSAGES" }, 400);
      const safeMessages = messages.map((m: Record<string, unknown>) => {
        const role = m.role === "assistant" ? "assistant" : "user";
        const content = String(m.content ?? "").trim();
        if (!content || content.length > 4000) throw new Error("INVALID_MESSAGE");
        return { role, content };
      });
      const { dailyLimit, usageCount, error: usageError } = await reserveAiUsage(adminClient, userId);
      if (usageError) {
        const limited = String(usageError.message ?? "").includes("AI_DAILY_LIMIT_REACHED");
        return json({ error: limited ? "AI_DAILY_LIMIT_REACHED" : "AI_USAGE_RESERVATION_FAILED" }, limited ? 429 : 503);
      }
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://navayi.app",
          "X-Title": "NAVAYI",
        },
        body: JSON.stringify({
          model: Deno.env.get("OPENROUTER_MODEL") ?? "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are NAVAYI, a calm, respectful personal sound and wellbeing companion. Be concise, supportive, and practical. Do not diagnose medical or mental health conditions, prescribe medication, or claim to replace professional care. Reply in the user's language.",
            },
            ...safeMessages,
          ],
          max_tokens: dailyLimit > 20 ? 1200 : 700,
          temperature: 0.65,
        }),
        signal: AbortSignal.timeout(25000),
      });
      const result = await response.json();
      if (!response.ok) return json({ error: "AI_PROVIDER_ERROR" }, 502);
      const answer = result?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) return json({ error: "EMPTY_AI_RESPONSE" }, 502);
      return json({ answer: answer.trim(), usage: { daily_limit: dailyLimit, requests_used_today: usageCount } });
    }


    if (action === "generate_experience") {
      const apiKey = Deno.env.get("OPENROUTER_API_KEY") ?? "";
      if (!apiKey) return json({ error: "AI_NOT_CONFIGURED" }, 503);
      const prompt = String(body.prompt ?? "").trim();
      const locale = String(body.locale ?? "en").trim().slice(0, 12);
      const mood = String(body.mood ?? "").trim().slice(0, 80);
      const goal = String(body.goal ?? "relaxation").trim().slice(0, 80);
      const narrator = String(body.narrator ?? "").trim().slice(0, 80);
      const tone = String(body.tone ?? "calm").trim().slice(0, 80);
      const title = String(body.title ?? goal).trim().slice(0, 160) || "NAVAYI session";
      const contentType = ["sleep", "meditation", "ambient", "voice", "story"].includes(String(body.content_type))
        ? String(body.content_type) : "meditation";
      const duration = Number(body.duration_minutes ?? 10);
      const soundscape = Array.isArray(body.soundscape)
        ? body.soundscape.slice(0, 8).map((v: unknown) => String(v).slice(0, 80))
        : [];
      if (prompt.length > 4000 || !Number.isInteger(duration) || duration < 1 || duration > 180) {
        return json({ error: "INVALID_EXPERIENCE_INPUT" }, 400);
      }
      const { dailyLimit, usageCount, error: usageError } = await reserveAiUsage(adminClient, userId);
      if (usageError) {
        const limited = String(usageError.message ?? "").includes("AI_DAILY_LIMIT_REACHED");
        return json({ error: limited ? "AI_DAILY_LIMIT_REACHED" : "AI_USAGE_RESERVATION_FAILED" }, limited ? 429 : 503);
      }
      const systemPrompt = [
        "You are NAVAYI's professional multilingual audio experience writer.",
        "Write an original, safe, emotionally grounded spoken script in the requested language.",
        "Do not diagnose, prescribe, promise treatment, or claim medical benefit.",
        "Avoid headings, stage directions, markdown, and meta commentary; output only narration text.",
        "Use natural pauses through punctuation. Do not include sound-effect labels.",
        "Respect the requested tone and narrator persona. Keep the language culturally natural.",
        "Do not imitate any living artist or identifiable public figure."
      ].join(" ");
      const userPrompt = [
        "Language tag: " + locale,
        "Experience type: " + contentType,
        "Duration target in minutes: " + duration,
        "Current mood: " + (mood || "not specified"),
        "User goal: " + goal,
        "Narrator persona: " + (narrator || "warm neutral narrator"),
        "Delivery tone: " + tone,
        "Selected soundscape: " + (soundscape.join(", ") || "none"),
        "User's creative direction: " + (prompt || "Create a gentle, original session appropriate to the goal.")
      ].join("\n");
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://navayi.app",
          "X-Title": "NAVAYI",
        },
        body: JSON.stringify({
          model: Deno.env.get("OPENROUTER_MODEL") ?? "openai/gpt-4o-mini",
          messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
          max_tokens: dailyLimit > 20 ? 1800 : 1000,
          temperature: 0.72,
        }),
        signal: AbortSignal.timeout(35000),
      });
      const result = await response.json();
      if (!response.ok) return json({ error: "AI_PROVIDER_ERROR" }, 502);
      const script = result?.choices?.[0]?.message?.content;
      if (typeof script !== "string" || !script.trim()) return json({ error: "EMPTY_AI_RESPONSE" }, 502);
      const { data: saved, error: saveError } = await ctx.supabase.from("generated_contents").insert({
        user_id: userId, title, content_type: contentType, locale, prompt,
        content_text: script.trim().slice(0, 20000), mood, goal, narrator, tone,
        soundscape: { layers: soundscape }, duration_minutes: duration, status: "text_ready",
      }).select("id,title,content_type,locale,content_text,mood,goal,narrator,tone,soundscape,duration_minutes,status,created_at").single();
      if (saveError || !saved) return json({ error: "CONTENT_SAVE_FAILED" }, 500);
      const { error: libraryError } = await ctx.supabase.from("library_items").upsert({
        user_id: userId, content_id: saved.id, content_type: contentType,
      }, { onConflict: "user_id,content_id,content_type", ignoreDuplicates: true });
      if (libraryError) return json({ error: "LIBRARY_SAVE_FAILED", content_id: saved.id }, 500);
      return json({ content: saved, usage: { daily_limit: dailyLimit, requests_used_today: usageCount } });
    }

    if (action === "tts_generate") {
      const text = String(body.text ?? "").trim();
      const locale = String(body.locale ?? "en").toLowerCase();
      const requestedTone = String(body.tone ?? "calm").toLowerCase();
      const contentId = String(body.content_id ?? "").trim();
      if (!text || text.length > 3000) return json({ error: "INVALID_TTS_TEXT" }, 400);

      // Verify ownership before reserving quota or calling any paid provider.
      if (contentId) {
        const { data: ownedContent } = await ctx.supabase.from("generated_contents")
          .select("id").eq("id", contentId).maybeSingle();
        if (!ownedContent) return json({ error: "CONTENT_NOT_FOUND" }, 404);
      }

      const requestedProvider = String(body.provider ?? Deno.env.get("NAVAYI_TTS_PROVIDER") ?? "auto").toLowerCase();
      if (!["auto", "gemini", "fish", "elevenlabs"].includes(requestedProvider)) {
        return json({ error: "INVALID_TTS_PROVIDER" }, 400);
      }
      const fishKey = Deno.env.get("FISH_AUDIO_API_KEY") ?? "";
      const elevenKey = Deno.env.get("ELEVENLABS_API_KEY") ?? "";
      const geminiServiceAccount = Deno.env.get("GEMINI_TTS_SERVICE_ACCOUNT_JSON") ?? "";
      const provider = requestedProvider === "auto"
        ? (geminiServiceAccount ? "gemini" : fishKey ? "fish" : elevenKey ? "elevenlabs" : "")
        : requestedProvider;
      if (!provider) return json({ error: "TTS_NOT_CONFIGURED" }, 503);
      if (provider === "fish" && !fishKey) return json({ error: "FISH_AUDIO_NOT_CONFIGURED" }, 503);
      if (provider === "elevenlabs" && !elevenKey) return json({ error: "VOICE_AI_NOT_CONFIGURED" }, 503);
      if (provider === "gemini" && !geminiServiceAccount) return json({ error: "GEMINI_TTS_NOT_CONFIGURED" }, 503);

      const localeCode = locale.split(/[-_]/)[0].toUpperCase();
      const narratorCode = String(body.narrator ?? "").toUpperCase().replace(/[^A-Z0-9]+/g, "_");
      const { error: usageError } = await reserveAiUsage(adminClient, userId);
      if (usageError) {
        const limited = String(usageError.message ?? "").includes("AI_DAILY_LIMIT_REACHED");
        return json({ error: limited ? "AI_DAILY_LIMIT_REACHED" : "AI_USAGE_RESERVATION_FAILED" }, limited ? 429 : 503);
      }

      let audioBytes: Uint8Array;
      let audioContentType = "audio/mpeg";
      let audioExtension = "mp3";
      if (provider === "gemini") {
        const { token, projectId } = await getGoogleTtsAccessToken(geminiServiceAccount);
        const location = Deno.env.get("GEMINI_TTS_LOCATION") ?? "eu";
        const model = Deno.env.get("GEMINI_TTS_MODEL") ?? "gemini-3.8-flash-tts";
        const voice = Deno.env.get("GEMINI_TTS_VOICE") ?? "Charon";
        const style = requestedTone === "warm" ? "Warm, gentle, intimate narration with natural pauses."
          : requestedTone === "reflective" ? "Reflective, unhurried narration with soft emphasis."
          : requestedTone === "clear" ? "Clear, steady, articulate narration."
          : "Calm, reassuring, unhurried narration.";
        const endpoint = "https://aiplatform." + location + ".rep.googleapis.com/v1/projects/"
          + encodeURIComponent(projectId) + "/locations/" + encodeURIComponent(location)
          + "/publishers/google/models/" + encodeURIComponent(model) + ":generateContent";
        const speech = await fetch(endpoint, {
          method: "POST",
          headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: style + "\n\nRead the following text exactly as written, in the language it is written.\n" + text }] }],
            generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { voice } } },
          }),
          signal: AbortSignal.timeout(90000),
        });
        const result = await speech.json();
        if (!speech.ok) return json({ error: "GEMINI_TTS_PROVIDER_ERROR", provider_status: speech.status }, 502);
        const audioPart = result?.candidates?.[0]?.content?.parts?.find((part: any) => part?.inlineData?.data);
        const encoded = audioPart?.inlineData?.data;
        const mimeType = String(audioPart?.inlineData?.mimeType ?? "audio/wav");
        if (typeof encoded !== "string" || !encoded) return json({ error: "GEMINI_TTS_EMPTY_AUDIO" }, 502);
        const decoded = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
        if (/audio\/L16|audio\/pcm/i.test(mimeType)) {
          const rate = Number(mimeType.match(/rate=(\d+)/i)?.[1] ?? 24000);
          audioBytes = pcm16ToWav(decoded, rate);
          audioContentType = "audio/wav";
          audioExtension = "wav";
        } else {
          audioBytes = decoded;
          audioContentType = mimeType.split(";")[0] || "audio/wav";
          audioExtension = audioContentType.includes("mpeg") ? "mp3" : "wav";
        }
      } else if (provider === "fish") {
        const referenceId = (narratorCode ? Deno.env.get("FISH_AUDIO_VOICE_ID_" + narratorCode + "_" + localeCode) : null)
          ?? (narratorCode ? Deno.env.get("FISH_AUDIO_VOICE_ID_" + narratorCode) : null)
          ?? Deno.env.get("FISH_AUDIO_VOICE_ID_" + localeCode)
          ?? Deno.env.get("FISH_AUDIO_VOICE_ID_DEFAULT")
          ?? "";
        const fishPayload: Record<string, unknown> = {
          text,
          format: "mp3",
          mp3_bitrate: 128,
          latency: "normal",
        };
        if (referenceId) fishPayload.reference_id = referenceId;
        const speech = await fetch("https://api.fish.audio/v1/tts", {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + fishKey,
            "Content-Type": "application/json",
            "model": Deno.env.get("FISH_AUDIO_TTS_MODEL") ?? "s2.1-pro-free",
          },
          body: JSON.stringify(fishPayload),
          signal: AbortSignal.timeout(90000),
        });
        if (!speech.ok) {
          return json({ error: "FISH_AUDIO_PROVIDER_ERROR", provider_status: speech.status }, 502);
        }
        audioBytes = new Uint8Array(await speech.arrayBuffer());
      } else {
        const voiceId = (narratorCode ? Deno.env.get("ELEVENLABS_VOICE_ID_" + narratorCode + "_" + localeCode) : null)
          ?? (narratorCode ? Deno.env.get("ELEVENLABS_VOICE_ID_" + narratorCode) : null)
          ?? Deno.env.get("ELEVENLABS_VOICE_ID_" + localeCode)
          ?? Deno.env.get("ELEVENLABS_VOICE_ID_DEFAULT")
          ?? "";
        if (!voiceId) return json({ error: "VOICE_ID_NOT_CONFIGURED" }, 503);
        const speech = await fetch(
          "https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voiceId) + "?output_format=mp3_44100_128",
          {
            method: "POST",
            headers: { "xi-api-key": elevenKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
            body: JSON.stringify({
              text,
              model_id: Deno.env.get("ELEVENLABS_TTS_MODEL") ?? "eleven_multilingual_v2",
              voice_settings: {
                stability: requestedTone === "clear" ? 0.78 : requestedTone === "reflective" ? 0.72 : requestedTone === "warm" ? 0.48 : 0.62,
                similarity_boost: 0.78,
                style: requestedTone === "warm" ? 0.38 : requestedTone === "reflective" ? 0.28 : 0.2,
                use_speaker_boost: true,
              },
            }),
            signal: AbortSignal.timeout(45000),
          },
        );
        if (!speech.ok) return json({ error: "TTS_PROVIDER_ERROR" }, 502);
        audioBytes = new Uint8Array(await speech.arrayBuffer());
      }

      if (audioBytes.length === 0 || audioBytes.length > 50 * 1024 * 1024) {
        return json({ error: "INVALID_AUDIO_RESPONSE" }, 502);
      }
      if (contentId) {
        const audioPath = userId + "/" + contentId + "/" + provider + "-" + crypto.randomUUID() + "." + audioExtension;
        const { error: uploadError } = await ctx.supabase.storage.from("navayi-private")
          .upload(audioPath, audioBytes, { contentType: audioContentType, upsert: false });
        if (uploadError) return json({ error: "AUDIO_STORAGE_FAILED" }, 500);
        const { error: updateError } = await ctx.supabase.from("generated_contents")
          .update({ audio_path: audioPath, status: "audio_ready", updated_at: new Date().toISOString() })
          .eq("id", contentId);
        if (updateError) return json({ error: "AUDIO_METADATA_SAVE_FAILED" }, 500);
        return json({ content_id: contentId, audio_path: audioPath, status: "audio_ready", provider });
      }
      return new Response(audioBytes, {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": audioContentType, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
      });
    }

    if (action === "ambient_generate") {
      const apiKey = Deno.env.get("ELEVENLABS_API_KEY") ?? "";
      if (!apiKey) return json({ error: "VOICE_AI_NOT_CONFIGURED" }, 503);
      const contentId = String(body.content_id ?? "").trim();
      const prompt = String(body.prompt ?? "").trim();
      const durationSeconds = Number(body.duration_seconds ?? 30);
      if (!contentId || !prompt || prompt.length > 1200 || !Number.isFinite(durationSeconds) || durationSeconds < 0.5 || durationSeconds > 30) {
        return json({ error: "INVALID_AMBIENT_INPUT" }, 400);
      }
      const { data: ownedContent } = await ctx.supabase.from("generated_contents")
        .select("id").eq("id", contentId).maybeSingle();
      if (!ownedContent) return json({ error: "CONTENT_NOT_FOUND" }, 404);
      const { error: usageError } = await reserveAiUsage(adminClient, userId);
      if (usageError) {
        const limited = String(usageError.message ?? "").includes("AI_DAILY_LIMIT_REACHED");
        return json({ error: limited ? "AI_DAILY_LIMIT_REACHED" : "AI_USAGE_RESERVATION_FAILED" }, limited ? 429 : 503);
      }
      const ambient = await fetch("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", {
        method: "POST",
        headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
        body: JSON.stringify({
          text: prompt,
          model_id: "eleven_text_to_sound_v2",
          duration_seconds: durationSeconds,
          prompt_influence: 0.55,
          loop: true,
        }),
        signal: AbortSignal.timeout(60000),
      });
      if (!ambient.ok) return json({ error: "AMBIENT_PROVIDER_ERROR" }, 502);
      const audioBytes = new Uint8Array(await ambient.arrayBuffer());
      const audioPath = userId + "/" + contentId + "/ambient-" + crypto.randomUUID() + ".mp3";
      const { error: uploadError } = await ctx.supabase.storage.from("navayi-private")
        .upload(audioPath, audioBytes, { contentType: "audio/mpeg", upsert: false });
      if (uploadError) return json({ error: "AUDIO_STORAGE_FAILED" }, 500);
      const { error: updateError } = await ctx.supabase.from("generated_contents")
        .update({ audio_path: audioPath, status: "audio_ready", updated_at: new Date().toISOString() })
        .eq("id", contentId);
      if (updateError) return json({ error: "AUDIO_METADATA_SAVE_FAILED" }, 500);
      return json({ content_id: contentId, audio_path: audioPath, status: "audio_ready", loop: true });
    }

    if (action === "stt_transcribe") {
      const apiKey = Deno.env.get("ELEVENLABS_API_KEY") ?? "";
      if (!apiKey) return json({ error: "VOICE_AI_NOT_CONFIGURED" }, 503);
      const encoded = String(body.audio_base64 ?? "");
      const mime = String(body.mime_type ?? "audio/mpeg");
      if (!encoded || encoded.length > 8000000 || !/^audio\/(mpeg|mp3|wav|webm|ogg|mp4|x-m4a)$/.test(mime)) {
        return json({ error: "INVALID_AUDIO_PAYLOAD" }, 400);
      }
      const { error: usageError } = await reserveAiUsage(adminClient, userId);
      if (usageError) {
        const limited = String(usageError.message ?? "").includes("AI_DAILY_LIMIT_REACHED");
        return json({ error: limited ? "AI_DAILY_LIMIT_REACHED" : "AI_USAGE_RESERVATION_FAILED" }, limited ? 429 : 503);
      }
      let bytes: Uint8Array;
      try { bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)); }
      catch { return json({ error: "INVALID_AUDIO_BASE64" }, 400); }
      const form = new FormData();
      form.append("file", new Blob([bytes], { type: mime }), "navayi-input");
      form.append("model_id", Deno.env.get("ELEVENLABS_STT_MODEL") ?? "scribe_v3");
      form.append("tag_audio_events", "false");
      const language = String(body.language_code ?? "").trim();
      if (/^[a-z]{2,3}$/.test(language)) form.append("language_code", language);
      const transcriptResponse = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
        method: "POST",
        headers: { "xi-api-key": apiKey },
        body: form,
        signal: AbortSignal.timeout(60000),
      });
      const transcript = await transcriptResponse.json();
      if (!transcriptResponse.ok) return json({ error: "STT_PROVIDER_ERROR" }, 502);
      const spokenText = String(transcript?.text ?? "").trim();
      if (!spokenText) return json({ error: "EMPTY_TRANSCRIPT" }, 502);
      return json({ text: spokenText, language_code: transcript?.language_code ?? null });
    }

    if (action === "fx_rates") {
      const supported = ["USD","EUR","GBP","CAD","AUD","CHF","JPY","CNY","INR","KRW","MXN","TRY","BRL","PLN","SEK","NOK","SGD","HKD","IDR","ZAR","THB","PHP","MYR","NZD","CZK","DKK","HUF","ILS","RON","ISK"];
      const response = await fetch("https://api.frankfurter.dev/v2/rates?base=USD&quotes=" + supported.filter((c) => c !== "USD").join(","), {
        headers: { "Accept": "application/json" },
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) return json({ error: "FX_PROVIDER_UNAVAILABLE" }, 503);
      const rows = await response.json();
      const rates: Record<string, number> = { USD: 1 };
      let rateDate = "";
      for (const row of rows) {
        if (row?.base === "USD" && supported.includes(row?.quote) && Number.isFinite(Number(row?.rate)) && Number(row.rate) > 0) {
          rates[row.quote] = Number(row.rate);
          rateDate = String(row.date ?? rateDate);
        }
      }
      if (Object.keys(rates).length < 2 || !rateDate) return json({ error: "FX_RATES_INCOMPLETE" }, 503);
      return new Response(JSON.stringify({
        base: "USD", rates, rate_date: rateDate,
        source: "Frankfurter reference rates (daily; not an intraday market quote)",
        fetched_at: new Date().toISOString(),
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=900" } });
    }

    if (action.startsWith("admin_") && !admin) return json({ error: "ADMIN_REQUIRED" }, 403);

    if (action === "admin_integrations_status") {
      return json({
        text_ai: { provider: "OpenRouter", configured: Boolean(Deno.env.get("OPENROUTER_API_KEY")), model: Deno.env.get("OPENROUTER_MODEL") ?? "openai/gpt-4o-mini" },
        tts: { provider: Deno.env.get("NAVAYI_TTS_PROVIDER") ?? "auto", primary: "Fish Audio", fallback: "ElevenLabs", fish_configured: Boolean(Deno.env.get("FISH_AUDIO_API_KEY")), fish_model: Deno.env.get("FISH_AUDIO_TTS_MODEL") ?? "s2.1-pro-free", fish_voice_ids_configured: Boolean(Deno.env.get("FISH_AUDIO_VOICE_ID_DEFAULT") || Deno.env.get("FISH_AUDIO_VOICE_ID_FEMALE_MIDDLE") || Deno.env.get("FISH_AUDIO_VOICE_ID_MALE_MIDDLE") || Deno.env.get("FISH_AUDIO_VOICE_ID_YOUNG_FEMALE") || Deno.env.get("FISH_AUDIO_VOICE_ID_YOUNG_MALE")), elevenlabs_configured: Boolean(Deno.env.get("ELEVENLABS_API_KEY")), elevenlabs_voice_id_configured: Boolean(Deno.env.get("ELEVENLABS_VOICE_ID_DEFAULT") || Deno.env.get("ELEVENLABS_VOICE_ID_FA") || Deno.env.get("ELEVENLABS_VOICE_ID_EN")) },
        stt: { provider: "ElevenLabs Scribe", configured: Boolean(Deno.env.get("ELEVENLABS_API_KEY")) },
        tron: { provider: "TronGrid", configured: Boolean(Deno.env.get("TRONGRID_API_KEY")) },
        crypto_pricing: { provider: Deno.env.get("CRYPTO_PRICE_PROVIDER") ?? "not_configured", configured: Boolean(Deno.env.get("CRYPTO_PRICE_API_KEY")) },
      });
    }

    if (action === "create_order") {
      const planCode = String(body.plan_code ?? "").trim();
      const asset = String(body.asset_code ?? "").trim().toUpperCase();
      const network = String(body.network ?? "").trim();
      const currency = String(body.currency_code ?? "USD").trim().toUpperCase();
      const supportedCurrencies = new Set(["USD","EUR","GBP","CAD","AUD","CHF","JPY","CNY","INR","KRW","MXN","TRY","BRL","PLN","SEK","NOK","SGD","HKD","IDR","ZAR","THB","PHP","MYR","NZD","CZK","DKK","HUF","ILS","RON","ISK"]);
      if (!supportedCurrencies.has(currency)) return json({ error: "UNSUPPORTED_CURRENCY" }, 400);
      const { data: plan, error: planError } = await adminClient
        .from("vip_plans").select("code,price_usd,duration_days")
        .eq("code", planCode).eq("is_active", true).maybeSingle();
      if (planError || !plan) return json({ error: "PLAN_NOT_AVAILABLE" }, 404);
      const { data: wallet, error: walletError } = await adminClient
        .from("wallet_addresses").select("asset_code,network,address")
        .eq("asset_code", asset).eq("network", network).eq("is_active", true).maybeSingle();
      if (walletError || !wallet) return json({ error: "WALLET_NOT_AVAILABLE" }, 404);
      let fxRate = 1;
      let fxRateDate = new Date().toISOString().slice(0, 10);
      if (currency !== "USD") {
        const fxResponse = await fetch("https://api.frankfurter.dev/v2/rate/USD/" + currency, { signal: AbortSignal.timeout(10000) });
        if (!fxResponse.ok) return json({ error: "FX_RATE_UNAVAILABLE" }, 503);
        const fx = await fxResponse.json();
        fxRate = Number(fx.rate);
        fxRateDate = String(fx.date ?? "");
        if (!Number.isFinite(fxRate) || fxRate <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(fxRateDate)) {
          return json({ error: "FX_RATE_INVALID" }, 503);
        }
      }
      const displayAmount = Number((Number(plan.price_usd) * fxRate).toFixed(6));
      // Lock a server-side crypto quote for ten minutes. Never accept a client-supplied rate.
      const tickerIds: Record<string, string> = {
        BTC: "btc-bitcoin", SOL: "sol-solana", TRX: "trx-tron",
        BNB: "bnb-binance-coin", XRP: "xrp-xrp", USDT: "usdt-tether",
      };
      const tickerId = tickerIds[asset];
      if (!tickerId) return json({ error: "CRYPTO_ASSET_NOT_SUPPORTED" }, 400);
      const quoteResponse = await fetch(
        "https://api.coinpaprika.com/v1/tickers/" + tickerId + "?quotes=USD",
        { headers: { "Accept": "application/json" }, signal: AbortSignal.timeout(10000) },
      );
      if (!quoteResponse.ok) return json({ error: "CRYPTO_PRICE_UNAVAILABLE" }, 503);
      const quote = await quoteResponse.json();
      const cryptoPriceUsd = Number(quote?.quotes?.USD?.price);
      if (!Number.isFinite(cryptoPriceUsd) || cryptoPriceUsd <= 0) {
        return json({ error: "CRYPTO_PRICE_INVALID" }, 503);
      }
      const precision: Record<string, number> = { BTC: 8, SOL: 6, TRX: 6, BNB: 8, XRP: 6, USDT: 6 };
      const cryptoExpectedAmount = Number((Number(plan.price_usd) / cryptoPriceUsd).toFixed(precision[asset] ?? 8));
      if (!Number.isFinite(cryptoExpectedAmount) || cryptoExpectedAmount <= 0) {
        return json({ error: "CRYPTO_AMOUNT_INVALID" }, 503);
      }
      const quotedAt = new Date();
      const quoteExpiresAt = new Date(quotedAt.getTime() + 10 * 60 * 1000);
      const { data: order, error } = await adminClient.from("payment_orders").insert({
        user_id: userId,
        plan_code: plan.code,
        asset_code: asset,
        network,
        expected_usd: plan.price_usd,
        currency_code: currency,
        display_amount: displayAmount,
        fx_rate: fxRate,
        fx_rate_date: fxRateDate,
        fx_source: "Frankfurter daily reference rates",
        wallet_address: wallet.address,
        crypto_expected_amount: cryptoExpectedAmount,
        crypto_price_usd: cryptoPriceUsd,
        crypto_quote_source: "CoinPaprika ticker API",
        crypto_quoted_at: quotedAt.toISOString(),
        crypto_quote_expires_at: quoteExpiresAt.toISOString(),
        status: "pending",
        verification_state: "pending",
      }).select("id,plan_code,asset_code,network,expected_usd,currency_code,display_amount,fx_rate,fx_rate_date,fx_source,wallet_address,crypto_expected_amount,crypto_price_usd,crypto_quote_source,crypto_quoted_at,crypto_quote_expires_at,status,created_at").single();
      if (error) return json({ error: "ORDER_CREATE_FAILED" }, 500);
      return json({ order });
    }

    if (action === "submit_tx") {
      const orderId = String(body.order_id ?? "");
      const txHash = String(body.tx_hash ?? "").trim();
      if (txHash.length < 8 || txHash.length > 200) return json({ error: "INVALID_TX_HASH" }, 400);
      const { data: existingOrder, error: loadError } = await adminClient.from("payment_orders")
        .select("id,crypto_quote_expires_at,crypto_expected_amount,tx_hash")
        .eq("id", orderId).eq("user_id", userId).eq("status", "pending").maybeSingle();
      if (loadError || !existingOrder) return json({ error: "ORDER_NOT_SUBMITTABLE" }, 409);
      if (!existingOrder.crypto_expected_amount || !existingOrder.crypto_quote_expires_at) {
        return json({ error: "CRYPTO_QUOTE_MISSING" }, 409);
      }
      // Accept the TXID even after quote expiry so a transfer broadcast before expiry
      // can still be checked against its on-chain timestamp. The verifier decides validity.
      const { data, error } = await adminClient.from("payment_orders")
        .update({ tx_hash: txHash, status: "submitted", verification_state: "pending", submitted_at: new Date().toISOString() })
        .eq("id", orderId).eq("user_id", userId).eq("status", "pending")
        .select("id,status,tx_hash").maybeSingle();
      if (error || !data) return json({ error: "ORDER_NOT_SUBMITTABLE" }, 409);
      return json({ order: data });
    }

    if (action === "admin_overview") {
      const [orders, plans] = await Promise.all([
        adminClient.from("payment_orders").select("*").order("created_at", { ascending: false }).limit(100),
        adminClient.from("vip_plans").select("*").order("created_at", { ascending: false }),
      ]);
      if (orders.error || plans.error) return json({ error: "ADMIN_DATA_LOAD_FAILED" }, 500);
      return json({ orders: orders.data ?? [], plans: plans.data ?? [] });
    }

    if (action === "admin_create_plan") {
      const code = String(body.code ?? "").trim().toLowerCase();
      const title = String(body.title ?? "").trim();
      const days = Number(body.duration_days);
      const price = Number(body.price_usd);
      if (!/^[a-z0-9_-]{2,32}$/.test(code) || !title || title.length > 80 ||
          !Number.isInteger(days) || days < 1 || days > 3650 ||
          !Number.isFinite(price) || price <= 0 || price > 100000) {
        return json({ error: "INVALID_PLAN" }, 400);
      }
      const { data, error } = await adminClient.from("vip_plans").upsert({
        code, title, duration_days: days, price_usd: price, is_active: true,
      }).select("*").single();
      if (error) return json({ error: "PLAN_SAVE_FAILED" }, 500);
      return json({ plan: data });
    }

    if (action === "admin_review_order") {
      const orderId = String(body.order_id ?? "");
      const decision = String(body.decision ?? "");
      if (!["confirmed", "rejected"].includes(decision)) return json({ error: "INVALID_DECISION" }, 400);
      if (decision === "confirmed") {
        const { data: verifiedOrder } = await adminClient.from("payment_orders")
          .select("verification_state,crypto_expected_amount,tx_hash")
          .eq("id", orderId).maybeSingle();
        if (verifiedOrder?.verification_state !== "verified" || !verifiedOrder.crypto_expected_amount || !verifiedOrder.tx_hash) {
          return json({ error: "CHAIN_VERIFICATION_REQUIRED" }, 409);
        }
      }
      const { data, error } = await adminClient.from("payment_orders")
        .update({
          status: decision,
          admin_note: String(body.admin_note ?? "").slice(0, 500) || null,
          verified_at: new Date().toISOString(),
        })
        .eq("id", orderId).eq("status", "submitted")
        .select("id,status").maybeSingle();
      if (error || !data) return json({ error: "ORDER_NOT_REVIEWABLE" }, 409);
      return json({ order: data });
    }

    return json({ error: "UNKNOWN_ACTION" }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    const safe = message === "INVALID_MESSAGE" ? message : "REQUEST_FAILED";
    return json({ error: safe }, 400);
  }
  }),
};
