import { createClient } from "npm:@supabase/supabase-js@2";
import { decide } from "./decide.ts";

Deno.serve(async (req) => {
  const secret = Deno.env.get("REVENUECAT_WEBHOOK_SECRET");
  if (!secret || req.headers.get("Authorization") !== secret) return new Response("unauthorized", { status: 401 });
  const body = await req.json().catch(() => null);
  const user = body?.event?.app_user_id;
  if (!/^[0-9a-f-]{36}$/i.test(user ?? "")) return new Response("ignored");
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: old, error: failed } = await admin.from("subscriptions").select("plan, expires_at, updated_at").eq("user_id", user).maybeSingle();
  if (failed) return new Response("db", { status: 500 }); // RevenueCat sends it again
  const row = decide(body.event, old);
  if (!row) return new Response("ignored");
  const { error } = await admin.from("subscriptions").upsert({ user_id: user, ...row });
  return error ? new Response("db", { status: 500 }) : new Response("ok");
});
