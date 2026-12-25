import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';
import de from '../i18n/de.json';
import en from '../i18n/en.json';
import es from '../i18n/es.json';
import fr from '../i18n/fr.json';
import pt from '../i18n/pt.json';
import { dayKey, nextStreak, type Goal, type Model, type Review } from './logic';
import { scheduleReminders } from './remind';
import { supabase } from './supabase';
import { seen } from './seen';

export const LANGS = { de, en, fr, es, pt };
export type Lang = keyof typeof LANGS;
export type Key = keyof typeof de;

type Local = {
  lang: Lang; coachName: string; model: Model | null; ageBand: 'under16' | '16plus' | null;
  done: number[]; streak: number; lastDay: string | null; xp: number; aiConsent: boolean;
  name: string; tone: number;
  goal: Goal | null; remindHour: number | null; goalSeen: string | null;
  avatar: string; coachAvatar: string; earnings: Earning[]; proofs: Record<number, string>;
  videoAt: Record<number, number>; // last scene of a video, -1 = watched
  review: Review;
  heard: string | null; // how this person found the app
  sub: string | null; // subtitle language in films, 'off', or null = app language
  preview: 'plus' | 'pro' | 'free' | null; // plan taken in Expo Go or a beta build, never in a release build
  paywallSeen: string | null; // day the offer was last shown by itself
};
export type Earning = { id: number; day: string; amount: number; note: string };

// parts of the state that are stored together in profiles.extra
const EXTRA = ['goal', 'remindHour', 'avatar', 'coachAvatar', 'earnings', 'tone', 'videoAt', 'review', 'heard', 'sub'] as const;
const extraOf = (s: Local) => Object.fromEntries(EXTRA.map((k) => [k, s[k]]));
const initial: Local = {
  lang: 'en', // everyone starts in English; quiz question 9 and the settings change it
  coachName: 'Max', model: null, ageBand: null,
  done: [], streak: 0, lastDay: null, xp: 0, aiConsent: false, name: '', tone: 0,
  goal: null, remindHour: 18, goalSeen: null, avatar: 'money', coachAvatar: 'smile', earnings: [], proofs: {}, videoAt: {}, review: {}, heard: null, sub: null, preview: null, paywallSeen: null,
};

type Store = Local & {
  ready: boolean; synced: boolean; session: Session | null; parentOk: boolean;
  t: (k: Key | string) => string;
  set: (p: Partial<Local>) => void;
  complete: (mission: number, proofPath?: string, note?: string) => Promise<void>;
  reset: (fresh?: boolean) => Promise<void>; // fresh = like a new install, language included
};
const Ctx = createContext<Store>(null as never);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Local>(initial);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [parentOk, setParentOk] = useState(false);
  const [syncedId, setSyncedId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(!supabase);

  useEffect(() => {
    AsyncStorage.getItem('state.v2').then((v) => { if (v) setS({ ...initial, ...JSON.parse(v) }); }).catch(() => {}).finally(() => setReady(true));
    const sub = supabase?.auth.onAuthStateChange((_e, x) => { setSession(x); setAuthReady(true); });
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem('state.v2', JSON.stringify(s)).catch(() => {}); }, [s, ready]);

  // after sign-in: a new account receives the guest progress, an existing one wins over the device
  useEffect(() => {
    if (!supabase || !session || !ready) return;
    const db = supabase;
    (async () => {
      const id = session.user.id;
      const { data: p, error } = await db.from('profiles').select('*').eq('id', id).single();
      if (error || !p) return;
      const fresh = !p.business_model && p.xp === 0;
      if (fresh) {
        await db.from('profiles').update({
          coach_name: s.coachName, locale: s.lang,
          ...(s.model ? { business_model: s.model } : {}),
          ...(s.ageBand && !p.age_band ? { age_band: s.ageBand } : {}),
          extra: extraOf(s),
        }).eq('id', id);
        for (const m of s.done) await db.rpc('complete_mission', { p_mission: m, p_day: dayKey() });
      }
      const { data: n } = await db.from('profiles').select('*').eq('id', id).single();
      const { data: c } = await db.from('completions').select('mission, day');
      if (!n) return;
      setParentOk(!!n.parent_consent_at);
      setS((x) => ({
        ...x, ...(n.extra ?? {}), proofs: Object.fromEntries((c ?? []).map((r) => [r.mission, r.day])), xp: n.xp, streak: n.streak, lastDay: n.last_day, ageBand: n.age_band, coachName: n.coach_name, name: n.display_name ?? '',
        lang: n.locale as Lang, model: (n.business_model as Model | null) ?? x.model,
        aiConsent: !!n.ai_consent_at, done: (c ?? []).map((r) => r.mission as number),
      }));
    })().catch(() => {}).finally(() => setSyncedId(session.user.id));
  }, [session?.user.id, ready]);

  // a test plan chosen before the sign-in reaches the server as soon as there is an account
  useEffect(() => {
    if (supabase && session && (s.preview === 'pro' || s.preview === 'plus')) supabase.rpc('claim_test_pro').then(() => {}, () => {});
  }, [session?.user.id, s.preview]);

  // a dead connection must not hold the start screen: after 8 seconds the state on the phone is used
  useEffect(() => {
    if (!session || !ready || syncedId === session.user.id) return;
    const id = setTimeout(() => setSyncedId(session.user.id), 8000);
    return () => clearTimeout(id);
  }, [session?.user.id, ready, syncedId]);

  const set = (p: Partial<Local>) => {
    setS((x) => ({ ...x, ...p }));
    if (supabase && session) {
      const row: Record<string, unknown> = {};
      if (p.lang) row.locale = p.lang;
      if (p.coachName) row.coach_name = p.coachName;
      if (p.name) row.display_name = p.name;
      if (p.ageBand) row.age_band = p.ageBand;
      if (p.model) row.business_model = p.model;
      if (p.aiConsent !== undefined) row.ai_consent_at = p.aiConsent ? new Date().toISOString() : null;
      if (EXTRA.some((k) => p[k] !== undefined)) row.extra = extraOf({ ...s, ...p });
      if (Object.keys(row).length) supabase.from('profiles').update(row).eq('id', session.user.id).then(() => {});
    }
  };

  const complete = async (mission: number, proofPath?: string, note?: string) => {
    const day = dayKey();
    if (supabase && session) {
      const { error } = await supabase.rpc('complete_mission', { p_mission: mission, p_day: day, p_proof: proofPath ?? null, p_note: note ?? null });
      if (error) throw error;
    }
    setS((x) => x.done.includes(mission) ? x : {
      ...x, done: [...x.done, mission], xp: x.xp + 50, streak: nextStreak(x.streak, x.lastDay, day), lastDay: day, proofs: { ...x.proofs, [mission]: day },
    });
  };

  const reset = async (fresh = false) => {
    await supabase?.auth.signOut({ scope: 'local' });
    await scheduleReminders(null, null, '', '');
    setS(fresh ? initial : { ...initial, lang: s.lang });
    setParentOk(false);
    setSyncedId(null);
    seen.intro = false;
  };

  const t = (k: string) => (LANGS[s.lang] as Record<string, string>)[k] ?? k;

  // renew the scheduled reminders on start and whenever goal, time or language change
  useEffect(() => { if (ready) scheduleReminders(s.goal, s.remindHour, t('notifTitle'), t('notifBody')); }, [ready, s.goal, s.remindHour, s.lang]);
  return <Ctx.Provider value={{ ...s, ready: ready && authReady, synced: !session || syncedId === session.user.id, session, parentOk, t, set, complete, reset }}>{children}</Ctx.Provider>;
}
