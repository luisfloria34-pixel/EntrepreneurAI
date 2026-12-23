import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import type { Session } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';
import de from '../i18n/de.json';
import en from '../i18n/en.json';
import es from '../i18n/es.json';
import fr from '../i18n/fr.json';
import pt from '../i18n/pt.json';
import { dayKey, nextStreak, type Model } from './logic';
import { supabase } from './supabase';

export const LANGS = { de, en, fr, es, pt };
export type Lang = keyof typeof LANGS;
export type Key = keyof typeof de;

type Local = {
  lang: Lang; coachName: string; model: Model | null; ageBand: 'under16' | '16plus' | null;
  done: number[]; streak: number; lastDay: string | null; xp: number; aiConsent: boolean;
};
const device = getLocales()[0]?.languageCode ?? 'en';
const initial: Local = {
  lang: (device in LANGS ? device : 'en') as Lang, coachName: 'Max', model: null, ageBand: null,
  done: [], streak: 0, lastDay: null, xp: 0, aiConsent: false,
};

type Store = Local & {
  ready: boolean; session: Session | null; parentOk: boolean;
  t: (k: Key | string) => string;
  set: (p: Partial<Local>) => void;
  complete: (mission: number, proofPath?: string) => Promise<void>;
  reset: () => Promise<void>;
};
const Ctx = createContext<Store>(null as never);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Local>(initial);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [parentOk, setParentOk] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('state').then((v) => { if (v) setS({ ...initial, ...JSON.parse(v) }); }).catch(() => {}).finally(() => setReady(true));
    const sub = supabase?.auth.onAuthStateChange((_e, x) => setSession(x));
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem('state', JSON.stringify(s)).catch(() => {}); }, [s, ready]);

  // after sign-in: push guest progress once, then take the server state
  useEffect(() => {
    if (!supabase || !session || !ready) return;
    const db = supabase;
    (async () => {
      const id = session.user.id;
      const { data: p } = await db.from('profiles').select('*').eq('id', id).single();
      if (!p) return;
      await db.from('profiles').update({
        coach_name: s.coachName, locale: s.lang,
        ...(s.model && !p.business_model ? { business_model: s.model } : {}),
        ...(s.ageBand && !p.age_band ? { age_band: s.ageBand } : {}),
      }).eq('id', id);
      const { data: c } = await db.from('completions').select('mission');
      const have = new Set((c ?? []).map((r) => r.mission));
      for (const m of s.done) if (!have.has(m)) await db.rpc('complete_mission', { p_mission: m, p_day: dayKey() });
      const { data: n } = await db.from('profiles').select('*').eq('id', id).single();
      if (!n) return;
      setParentOk(!!n.parent_consent_at);
      setS((x) => ({
        ...x, xp: n.xp, streak: n.streak, lastDay: n.last_day, ageBand: n.age_band ?? x.ageBand,
        aiConsent: !!n.ai_consent_at, done: [...new Set([...x.done, ...have])] as number[],
      }));
    })();
  }, [session?.user.id, ready]);

  const set = (p: Partial<Local>) => {
    setS((x) => ({ ...x, ...p }));
    if (supabase && session) {
      const row: Record<string, unknown> = {};
      if (p.lang) row.locale = p.lang;
      if (p.coachName) row.coach_name = p.coachName;
      if (p.ageBand) row.age_band = p.ageBand;
      if (p.model) row.business_model = p.model;
      if (p.aiConsent !== undefined) row.ai_consent_at = p.aiConsent ? new Date().toISOString() : null;
      if (Object.keys(row).length) supabase.from('profiles').update(row).eq('id', session.user.id).then(() => {});
    }
  };

  const complete = async (mission: number, proofPath?: string) => {
    const day = dayKey();
    if (supabase && session) {
      const { error } = await supabase.rpc('complete_mission', { p_mission: mission, p_day: day, p_proof: proofPath ?? null });
      if (error) throw error;
    }
    setS((x) => x.done.includes(mission) ? x : {
      ...x, done: [...x.done, mission], xp: x.xp + 50, streak: nextStreak(x.streak, x.lastDay, day), lastDay: day,
    });
  };

  const reset = async () => {
    await supabase?.auth.signOut({ scope: 'local' });
    setS({ ...initial, lang: s.lang });
    setParentOk(false);
  };

  const t = (k: string) => (LANGS[s.lang] as Record<string, string>)[k] ?? k;
  return <Ctx.Provider value={{ ...s, ready, session, parentOk, t, set, complete, reset }}>{children}</Ctx.Provider>;
}
