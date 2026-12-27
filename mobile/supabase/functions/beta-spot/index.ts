// Launch week: the owner's dashboard gives and takes the 100 spots. Same login session as the function "beta", checked below.
import { createClient } from "npm:@supabase/supabase-js@2";

const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, KEY, { auth: { persistSession: false } });
const HEAD = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json", "Cache-Control": "no-store" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: HEAD });
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + KEY)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const owner = async (req: Request) => {
  const t = req.headers.get("authorization")?.replace("Bearer ", "") ?? "";
  if (!/^[0-9a-f]{64}$/.test(t)) return false;
  const { data } = await db.from("beta_sessions").select("expires_at").eq("hash", await hash(t)).maybeSingle();
  return !!data && new Date(data.expires_at) > new Date();
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: HEAD });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    if (!(await owner(req))) return json({ error: "login" }, 401);
    const raw = await req.text();
    if (raw.length > 1000) return json({ error: "size" }, 413);
    const b = JSON.parse(raw);
    if (b.action === "list") {
      const rows: unknown[] = [];
      for (let i = 0; i < 20; i++) {
        const { data, error } = await db.from("beta_signups").select("id,email,confirmed_at,launch_sent_at,spot_at,spot_used_at,spot_plan").not("confirmed_at", "is", null).order("confirmed_at").order("id").range(i * 1000, i * 1000 + 999);
        if (error) throw error;
        rows.push(...data); if (data.length < 1000) break;
      }
      return json({ rows });
    }
    if (b.action === "set") {
      if (!UUID.test(b.id) || typeof b.on !== "boolean") return json({ error: "invalid" }, 400);
      const { data, error } = await db.rpc("beta_spot", { p_id: b.id, p_on: b.on });
      if (error) throw error;
      return data === "ok" ? json({ ok: true }) : json({ error: data }, 409);
    }
    return json({ error: "action" }, 400);
  } catch (e) {
    console.error(e instanceof Error ? e.message : "error"); // no addresses in the log
    return json({ error: "server" }, 500);
  }
});
