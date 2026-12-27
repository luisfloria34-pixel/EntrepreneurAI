import { createClient } from "npm:@supabase/supabase-js@2";
import { revokeApple } from "./apple.ts";

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return new Response("unauthorized", { status: 401 });

  const bucket = admin.storage.from("proofs");
  for (;;) {
    const { data: files, error } = await bucket.list(user.id, { limit: 100 });
    if (error) return new Response("storage", { status: 500 });
    if (!files.length) break;
    const { error: rm } = await bucket.remove(files.map((f) => `${user.id}/${f.name}`));
    if (rm) return new Response("storage", { status: 500 });
  }
  // never a reason to keep an account that should go
  const appleCode = (await req.json().catch(() => null))?.appleCode;
  if (typeof appleCode === "string" && appleCode.length < 2000) {
    const ok = await revokeApple(appleCode, { team: Deno.env.get("APPLE_TEAM_ID"), kid: Deno.env.get("APPLE_KEY_ID"), key: Deno.env.get("APPLE_PRIVATE_KEY") }).catch(() => false);
    if (!ok) console.error("apple token not revoked");
  }
  const { error } = await admin.auth.admin.deleteUser(user.id);
  return error ? new Response("delete", { status: 500 }) : new Response("ok");
});
