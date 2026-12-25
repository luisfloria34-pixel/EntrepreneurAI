// Public settings from the database (table app_info), kept on the phone for offline use.
// The repo is public: operator details never go into git.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

const env = {
  operator_name: process.env.EXPO_PUBLIC_OPERATOR_NAME ?? '',
  operator_street: process.env.EXPO_PUBLIC_OPERATOR_STREET ?? '',
  operator_city: process.env.EXPO_PUBLIC_OPERATOR_CITY ?? '',
  operator_email: process.env.EXPO_PUBLIC_OPERATOR_EMAIL ?? '',
};
let info: Record<string, string> = { ...env };
let loading: Promise<void> | null = null;

const load = async () => {
  const kept = await AsyncStorage.getItem('app_info').catch(() => null);
  if (kept) info = { ...env, ...JSON.parse(kept) };
  const { data } = (await supabase?.from('app_info').select('key, value')) ?? {};
  if (!data?.length) { loading = null; return; } // offline: try again on the next screen
  const fresh = Object.fromEntries(data.map((r) => [r.key, r.value as string]));
  info = { ...env, ...fresh };
  AsyncStorage.setItem('app_info', JSON.stringify(fresh)).catch(() => {});
};

export function useInfo() {
  const [now, setNow] = useState(info);
  useEffect(() => {
    let live = true;
    (loading ??= load()).catch(() => { loading = null; }).finally(() => { if (live) setNow(info); });
    return () => { live = false; };
  }, []);
  return { name: now.operator_name, street: now.operator_street, city: now.operator_city, email: now.operator_email, phoneLogin: now.phone_login === 'on' };
}
