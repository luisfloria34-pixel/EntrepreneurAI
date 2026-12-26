import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { daysUntil, running } from './logic';
import { storePlan } from './rc';
import { useStore } from './store';
import { supabase } from './supabase';

export type Plan = 'plus' | 'pro';
type Paid = { plan: Plan; end: string };
export const DAILY = { free: 3, plus: 30, pro: 100 }; // same numbers as use_coach() in the database
// Set only by the beta build profiles in eas.json
export const BETA = process.env.EXPO_PUBLIC_BETA === '1';
// Beta builds and Expo Go have no store products: there the plan buttons work without a payment. Release builds never do this.
export const PREVIEW = BETA || Constants.executionEnvironment === ExecutionEnvironment.StoreClient || Platform.OS === 'web';

const valid = (p: Paid | null | undefined) => (p && new Date(p.end) > new Date() ? p : null);
async function paidPlan(userId: string): Promise<Paid | null> {
  const [server, store] = await Promise.all([
    supabase!.from('subscriptions').select('plan, expires_at').maybeSingle(),
    storePlan(userId).catch(() => null),
  ]);
  if (server.error && !store) throw server.error; // unknown, not "free"
  const both = [valid(store), valid(server.data && { plan: server.data.plan as Plan, end: server.data.expires_at })].filter((p) => p !== null);
  return both.find((p) => p.plan === 'pro') ?? both[0] ?? null;
}

/** undefined = not known yet, null = free. Read again every time the screen comes back; without a network the last known plan counts. */
export function usePlan(): Plan | null | undefined {
  const { session, known, preview, paid, trialEnd, set } = useStore();
  const [asked, setAsked] = useState(false);
  useFocusEffect(useCallback(() => {
    let current = true;
    if (session) paidPlan(session.user.id).then((p) => {
      if (!current) return;
      if (p?.plan !== paid?.plan || p?.end !== paid?.end) set({ paid: p });
      setAsked(true);
    }).catch(() => { if (current) setAsked(true); });
    return () => { current = false; };
  }, [session?.user.id]));
  if (PREVIEW && preview) return preview === 'free' ? null : preview;
  if (!known) return null;
  return valid(paid)?.plan ?? (running(trialEnd) ? 'plus' : asked || (trialEnd && !session) ? null : undefined);
}

/** The 3 days of Plus: days left while they are what opens the app, 'over' afterwards, null = never started or paid */
export function useTrial(): number | 'over' | null {
  const { preview, paid, trialEnd } = useStore();
  if (!trialEnd || valid(paid) || (PREVIEW && (preview === 'plus' || preview === 'pro'))) return null;
  return running(trialEnd) && !(PREVIEW && preview === 'free') ? daysUntil(trialEnd) : 'over';
}
