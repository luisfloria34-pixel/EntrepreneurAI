import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  const secret = Deno.env.get("REVENUECAT_WEBHOOK_SECRET");
  if (!secret || req.headers.get("Authorization") !== secret) return new Response("unauthorized", { status: 401 });
  const { event } = await req.json();
  const user = event?.app_user_id;
  if (!/^[0-9a-f-]{36}$/i.test(user ?? "") || !event.expiration_at_ms) return new Response("ignored");
  const ids: string[] = event.entitlement_ids ?? [];
  const plan = ids.includes("pro") ? "pro" : ids.includes("plus") ? "plus" : null;
  if (!plan) return new Response("ignored");
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await admin.from("subscriptions").upsert({
    user_id: user, plan, expires_at: new Date(event.expiration_at_ms).toISOString(), updated_at: new Date().toISOString(),
  });
  return error ? new Response("db", { status: 500 }) : new Response("ok");
});
