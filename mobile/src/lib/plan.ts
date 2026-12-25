import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { useStore } from './store';
import { supabase } from './supabase';

export type Plan = 'plus' | 'pro';
export const DAILY = { free: 3, plus: 30, pro: 100 }; // same numbers as use_coach() in the database
// Set only by the beta build profiles in eas.json
export const BETA = process.env.EXPO_PUBLIC_BETA === '1';
// Beta builds and Expo Go have no store products: there the plan buttons work without a payment. Release builds never do this.
export const PREVIEW = BETA || Constants.executionEnvironment === ExecutionEnvironment.StoreClient || Platform.OS === 'web';

export async function activePlan(): Promise<Plan | null> {
  if (!supabase) return null;
  const { data } = await supabase.from('subscriptions').select('plan, expires_at').maybeSingle();
  return data && new Date(data.expires_at) > new Date() ? (data.plan as Plan) : null;
}

/** undefined = not known yet, null = free. Read again every time the screen comes back. */
export function usePlan() {
  const { session, preview } = useStore();
  const [plan, setPlan] = useState<Plan | null | undefined>(undefined);
  useFocusEffect(useCallback(() => {
    let current = true;
    if (!session) setPlan(null);
    else activePlan().then((p) => { if (current) setPlan(p); }).catch(() => {});
    return () => { current = false; };
  }, [session?.user.id]));
  return PREVIEW && preview ? (preview === 'free' ? null : preview) : plan;
}
