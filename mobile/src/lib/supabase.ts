import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// only public values belong in the app
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** Gives up after 15 seconds (AI answers and photos: 45) instead of waiting forever without a network */
const patient: typeof fetch = async (input, init) => {
  const stop = new AbortController();
  const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const id = setTimeout(() => stop.abort(), /\/(functions|storage)\//.test(href) ? 45000 : 15000);
  const outer = init?.signal;
  if (outer) { if (outer.aborted) stop.abort(); else outer.addEventListener('abort', () => stop.abort()); }
  try { return await fetch(input, { ...init, signal: stop.signal }); } finally { clearTimeout(id); }
};

export const supabase = url && key
  ? createClient(url, key, { db: { retry: false }, global: { fetch: patient }, auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' } })
  : null;

export const authConfig = { url, key };
