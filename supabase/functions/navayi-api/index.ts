import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function envKey(name: string, legacyName: string): string {
  const bundle = Deno.env.get(name);
  if (bundle) {
    try {
      const parsed = JSON.parse(bundle);
      if (typeof parsed.default === "string") return parsed.default;
    } catch { /* use legacy key */ }
  }
  return Deno.env.get(legacyName) ?? "";
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL") ?? "";
    const publishableKey = envKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
    const secretKey = envKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !publishableKey) return json({ error: "BACKEND_NOT_CONFIGURED" }, 503);

    const authorization = req.headers.get("Authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "");
    if (!token || token === authorization) return json({ error: "AUTH_REQUIRED" }, 401);

    const userClient = createClient(url, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    const user = userData.user;
    if (userError || !user) return json({ error: "AUTH_REQUIRED" }, 401);

    const body = await req.json();
    const action = String(body?.action ?? "");
    const admin = user.app_metadata?.role === "admin";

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
          max_tokens: 700,
          temperature: 0.65,
        }),
      });
      const result = await response.json();
      if (!response.ok) return json({ error: "AI_PROVIDER_ERROR" }, 502);
      const answer = result?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) return json({ error: "EMPTY_AI_RESPONSE" }, 502);
      return json({ answer: answer.trim() });
    }

    if (!secretKey) return json({ error: "SERVER_SECRET_NOT_CONFIGURED" }, 503);
    const adminClient = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (action === "create_order") {
      const planCode = String(body.plan_code ?? "").trim();
      const asset = String(body.asset_code ?? "").trim().toUpperCase();
      const network = String(body.network ?? "").trim();
      const { data: plan, error: planError } = await adminClient
        .from("vip_plans").select("code,price_usd,duration_days")
        .eq("code", planCode).eq("is_active", true).maybeSingle();
      if (planError || !plan) return json({ error: "PLAN_NOT_AVAILABLE" }, 404);
      const { data: wallet, error: walletError } = await adminClient
        .from("wallet_addresses").select("asset_code,network,address")
        .eq("asset_code", asset).eq("network", network).eq("is_active", true).maybeSingle();
      if (walletError || !wallet) return json({ error: "WALLET_NOT_AVAILABLE" }, 404);
      const { data: order, error } = await adminClient.from("payment_orders").insert({
        user_id: user.id,
        plan_code: plan.code,
        asset_code: asset,
        network,
        expected_usd: plan.price_usd,
        wallet_address: wallet.address,
        status: "pending",
      }).select("id,plan_code,asset_code,network,expected_usd,wallet_address,status,created_at").single();
      if (error) return json({ error: "ORDER_CREATE_FAILED" }, 500);
      return json({ order });
    }

    if (action === "submit_tx") {
      const orderId = String(body.order_id ?? "");
      const txHash = String(body.tx_hash ?? "").trim();
      if (txHash.length < 8 || txHash.length > 200) return json({ error: "INVALID_TX_HASH" }, 400);
      const { data, error } = await adminClient.from("payment_orders")
        .update({ tx_hash: txHash, status: "submitted", submitted_at: new Date().toISOString() })
        .eq("id", orderId).eq("user_id", user.id).eq("status", "pending")
        .select("id,status,tx_hash").maybeSingle();
      if (error || !data) return json({ error: "ORDER_NOT_SUBMITTABLE" }, 409);
      return json({ order: data });
    }

    if (action.startsWith("admin_") && !admin) return json({ error: "ADMIN_REQUIRED" }, 403);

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
});
