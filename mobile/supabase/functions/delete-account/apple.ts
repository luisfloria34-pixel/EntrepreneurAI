// Deleting an account also ends "Sign in with Apple" for this app (App Store guideline 5.1.1(v)).
// Secrets: APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (content of the .p8 file). Without them nothing happens here.
import { importPKCS8, SignJWT } from "npm:jose@5";

const APP = "com.luisfloria.entrepreneurai";
type Env = { team?: string; kid?: string; key?: string };

/** true = revoked. A one-time code from the phone is exchanged for a token, and that token is revoked. */
export async function revokeApple(code: string, env: Env, call: typeof fetch = fetch): Promise<boolean> {
  if (!env.team || !env.kid || !env.key) return false;
  const secret = await new SignJWT({}).setProtectedHeader({ alg: "ES256", kid: env.kid }).setIssuer(env.team).setSubject(APP)
    .setAudience("https://appleid.apple.com").setIssuedAt().setExpirationTime("5m")
    .sign(await importPKCS8(env.key.replace(/\\n/g, "\n").trim(), "ES256"));
  const post = (path: string, more: Record<string, string>) => call(`https://appleid.apple.com/auth/${path}`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: APP, client_secret: secret, ...more }),
  });
  const got = await post("token", { grant_type: "authorization_code", code });
  const token = got.ok ? (await got.json()).refresh_token : null;
  if (!token) return false;
  return (await post("revoke", { token, token_type_hint: "refresh_token" })).ok;
}
