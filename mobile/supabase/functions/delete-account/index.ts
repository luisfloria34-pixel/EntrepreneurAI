import { createClient } from "npm:@supabase/supabase-js@2";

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
  // TODO before iOS release: revoke Sign in with Apple token (needs Apple key)
  const { error } = await admin.auth.admin.deleteUser(user.id);
  return error ? new Response("delete", { status: 500 }) : new Response("ok");
});
