import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useStore } from './store';
import { supabase } from './supabase';

export type Plan = 'plus' | 'pro';

export async function activePlan(): Promise<Plan | null> {
  if (!supabase) return null;
  const { data } = await supabase.from('subscriptions').select('plan, expires_at').maybeSingle();
  return data && new Date(data.expires_at) > new Date() ? (data.plan as Plan) : null;
}

/** undefined = not known yet, null = free. Read again every time the screen comes back. */
export function usePlan() {
  const { session } = useStore();
  const [plan, setPlan] = useState<Plan | null | undefined>(undefined);
  useFocusEffect(useCallback(() => {
    let current = true;
    if (!session) setPlan(null);
    else activePlan().then((p) => { if (current) setPlan(p); }).catch(() => {});
    return () => { current = false; };
  }, [session?.user.id]));
  return plan;
}
