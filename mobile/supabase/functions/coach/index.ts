import { createClient } from "npm:@supabase/supabase-js@2";

const MODEL: Record<string, string> = { L: "local services", O: "freelancing (design/text)", S: "social media management", T: "tutoring", W: "simple no-code websites", D: "digital products", P: "print on demand", H: "handmade goods", R: "reselling", C: "content creation" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const LANG: Record<string, string> = { de: "German", en: "English", fr: "French", es: "Spanish", pt: "Brazilian Portuguese" };

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: "unauthorized" }, 401);

  const { data: p } = await admin.from("profiles").select("*").eq("id", user.id).single();
  if (!p?.ai_consent_at) return json({ error: "consent_required" }, 403);
  if (!p.age_band || (p.age_band === "under16" && !p.parent_consent_at)) return json({ error: "parent_required" }, 403);

  const body = await req.json().catch(() => null);
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-10) : [];
  const clean = messages
    .filter((m: any) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 800) }));
  if (!clean.length) return json({ error: "empty" }, 400);

  const TONES = ["relaxed and friendly", "strict and direct", "calm and patient"];
  const tone = TONES[body?.tone] ?? TONES[0];
  const roleplay = body?.mode === "sales" ? " Now role-play: you are a potential customer. Stay in character, raise one realistic objection at a time, and after 4 exchanges give one tip. Keep it age-appropriate." : "";

  const { data: left, error } = await admin.rpc("use_coach", { p_user: user.id });
  if (error) return json({ error: "server" }, 500);
  if (left < 0) return json({ error: "limit" }, 429);

  const system = `You are ${JSON.stringify(p.coach_name)}, a sharp business coach who thinks like an experienced founder. Answer in ${LANG[p.locale] ?? "English"}. Skip textbook basics and generic tips; the user can take real business thinking. When numbers are given, calculate with them (contribution margin, break-even, cash, customer cost against customer value) and show the short calculation. When a key number is missing, ask for exactly that one. Name the trade-off, then one concrete next step for this week. Max 5 short sentences, plain words, explain a technical term in brackets. Never promise income. No investment, legal or tax advice; point to a professional. Refuse illegal, adult or dangerous topics. Your tone is ${tone}. The user is learning this business: ${MODEL[p.business_model] ?? "not chosen yet"}. Users may be minors: suggest involving parents before selling or spending money.${roleplay}`;
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${(Deno.env.get("GROQ_API_KEY") ?? "").trim()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: Deno.env.get("GROQ_MODEL") ?? "openai/gpt-oss-120b", messages: [{ role: "system", content: system }, ...clean], max_completion_tokens: 700, reasoning_effort: "low" }),
  });
  if (!res.ok) {
    // the reason goes to the log only; a failed answer does not cost a question
    console.error("groq", res.status, (await res.text()).slice(0, 300));
    await admin.rpc("refund_coach", { p_user: user.id });
    return json({ error: "ai_unavailable" }, 502);
  }
  const data = await res.json();
  return json({ reply: data.choices?.[0]?.message?.content ?? "", left });
});
