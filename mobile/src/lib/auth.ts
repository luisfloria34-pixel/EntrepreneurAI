import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { authConfig, supabase } from './supabase';

export const redirectUrl = (query = '') => Linking.createURL('auth') + query;

const seen = new Map<string, Promise<boolean>>();
/** A one-time code may arrive twice (browser result and deep link): exchange it once. */
export function exchange(code: string) {
  let p = seen.get(code);
  if (!p) {
    p = supabase ? supabase.auth.exchangeCodeForSession(code).then(({ error }) => !error) : Promise.resolve(false);
    seen.set(code, p);
  }
  return p;
}

export async function providerEnabled(name: 'google' | 'apple') {
  try {
    const r = await fetch(`${authConfig.url}/auth/v1/settings`, { headers: { apikey: authConfig.key! } });
    return !!(await r.json()).external?.[name];
  } catch { return false; }
}

export async function signInWithGoogle(): Promise<'ok' | 'off' | 'cancel' | 'error'> {
  if (!supabase) return 'error';
  if (!(await providerEnabled('google'))) return 'off';
  const redirectTo = redirectUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } });
  if (error || !data.url) return 'error';
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return 'cancel';
  const code = Linking.parse(res.url).queryParams?.code;
  return typeof code === 'string' && (await exchange(code)) ? 'ok' : 'error';
}
