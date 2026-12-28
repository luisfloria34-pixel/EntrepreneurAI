import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import de from '../i18n/de.json';
import en from '../i18n/en.json';
import es from '../i18n/es.json';
import fr from '../i18n/fr.json';
import pt from '../i18n/pt.json';
import { lesson } from '../content';
import { dayKey, levelOf, MODELS, moveFlame, nextStep, openTask, type Due, type Exams, type Goal, type Model, type Review, type Biz, type Lead } from './logic';
import { account, flush, push, setAccount, type Entry, type Photo } from './queue';
import { setLook, type Look } from '../look';
import { scheduleReminders } from './remind';
import { supabase } from './supabase';
import { seen } from './seen';

export const LANGS = { de, en, fr, es, pt };
export type Lang = keyof typeof LANGS;
export type Key = keyof typeof de;

type Local = {
  lang: Lang; coachName: string; model: Model | null; ageBand: 'under16' | '16plus' | null;
  done: number[]; streak: number; lastDay: string | null; shields: number; frozen: string[]; duo: boolean; xp: number; aiConsent: boolean;
  name: string; tone: number;
  goal: Goal | null; remindHour: number | null; goalSeen: string | null;
  avatar: string; coachAvatar: string; earnings: Earning[]; proofs: Record<number, string>;
  videoAt: Record<number, number>; // last scene of a video, -1 = watched
  review: Review;
  exams: Exams;
  paid: { plan: 'plus' | 'pro'; end: string } | null; // last known subscription, for the time without a network
  heard: string | null; // how this person found the app
  due: Due | null; // task of the last film, until its proof is sent
  filmRate: number; // speed of the films
  filmDark: boolean; // films on black instead of white
  sub: string | null; // film language, see video/lang.ts; null = app language
  preview: 'plus' | 'pro' | 'free' | null; // plan taken in Expo Go or a beta build, never in a release build
  look: Look; // colours the user picked
  trialEnd: string | null; // end of the 3 free days of Plus, decided by the server
  trialSeen: boolean; // the welcome was shown
  biz: Biz | null; // price, costs and sales of the own business
  cases: Record<number, [day: string, right: boolean]>; // solved business cases
  leads: Lead[]; // customers to win; never sent to the server, they are other people
  dealSeen: number; // highest discount that was already shown by itself
  paywallSeen: string | null; // day the offer was last shown by itself
};
export type Earning = Entry;

// parts of the state that are stored together in profiles.extra
const EXTRA = ['goal', 'remindHour', 'avatar', 'coachAvatar', 'tone', 'videoAt', 'review', 'heard', 'frozen', 'sub', 'filmDark', 'filmRate', 'due', 'exams', 'look', 'biz', 'cases'] as const;
const extraOf = (s: Local) => Object.fromEntries(EXTRA.map((k) => [k, s[k]]));
const initial: Local = {
  lang: 'en', // everyone starts in English; quiz question 9 and the settings change it
  coachName: 'Max', model: null, ageBand: null,
  done: [], streak: 0, lastDay: null, shields: 0, frozen: [], duo: false, // duo: the server knows shields and friends (migration 0018)
   xp: 0, aiConsent: false, name: '', tone: 0,
  goal: null, remindHour: 18, goalSeen: null, avatar: 'money', coachAvatar: 'bull', earnings: [], proofs: {}, videoAt: {}, review: {}, exams: {}, paid: null, heard: null, sub: null, filmDark: false, filmRate: 1, due: null, preview: null, look: 'navy', trialEnd: null, trialSeen: false, biz: null, cases: {}, leads: [], dealSeen: 0, paywallSeen: null,
};

// the plain smile was the coach before there was a mascot
const face = (x: Local): Local => (x.coachAvatar === 'smile' ? { ...x, coachAvatar: 'bull' } : x);

type Store = Local & {
  ready: boolean; synced: boolean; session: Session | null; parentOk: boolean;
  t: (k: Key | string) => string;
  set: (p: Partial<Local>) => void;
  remind: (ask?: boolean) => Promise<boolean>; // plans the reminders again; false = the phone does not allow them
  complete: (mission: number, photo?: Photo, note?: string) => void;
  keepFlame: () => void; // a training, a review or a passed exam also counts for the streak
  known: boolean; // this phone belongs to an account, even if the session cannot be renewed right now
  reset: (fresh?: boolean) => Promise<void>; // fresh = like a new install, language included
  refresh: () => Promise<void>; // reads the account again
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
  const [known, setKnown] = useState(false);
  setLook(s.look); // before the screens draw
  const now = useRef(s); // newest state, also between two renders
  now.current = s;

  useEffect(() => {
    AsyncStorage.getItem('state.v2').then((v) => { if (v) setS(face({ ...initial, ...JSON.parse(v) })); }).catch(() => {}).finally(() => setReady(true));
    const sub = supabase?.auth.onAuthStateChange((_e, x) => { setSession(x); setAuthReady(true); });
    account().then((id) => setKnown(!!id));
    // without a network the session cannot be renewed: start anyway with what is on the phone
    const id = setTimeout(() => setAuthReady(true), 4000);
    const app = AppState.addEventListener('change', (x) => { if (x === 'active') flush(); });
    return () => { sub?.data.subscription.unsubscribe(); clearTimeout(id); app.remove(); };
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem('state.v2', JSON.stringify(s)).catch(() => {}); }, [s, ready]);

  // after sign-in: a new account receives the guest progress, an existing one wins over the device
  // runs at the sign-in and again when a screen is pulled down
  const refresh = async () => {
      if (!supabase || !session || !ready) return;
      const db = supabase;
      const id = session.user.id;
      await setAccount(id);
      setKnown(true);
      // what was done without a connection goes first; if it cannot be sent, the phone keeps its own state
      if (!(await flush())) return;
      const { data: p, error } = await db.from('profiles').select('*').eq('id', id).single();
      if (error || !p) return;
      const mine = now.current;
      const fresh = !p.business_model && p.xp === 0;
      if (fresh) {
        push({ k: 'row', row: {
          coach_name: mine.coachName, locale: mine.lang,
          ...(mine.model ? { business_model: mine.model } : {}),
          ...(mine.ageBand && !p.age_band ? { age_band: mine.ageBand } : {}),
          extra: extraOf(mine),
        } });
        for (const m of mine.done) push({ k: 'mission', mission: m, day: dayKey(), at: Date.now() });
        if (mine.streak && mine.lastDay) push({ k: 'keep', day: mine.lastDay, streak: mine.streak }); // the flame moves over too
        if (mine.earnings.length) push({ k: 'earn', list: mine.earnings });
        await account(); // let the pushes land in the queue
        if (!(await flush())) return;
      }
      const { data: n } = await db.from('profiles').select('*').eq('id', id).single();
      const { data: c } = await db.from('completions').select('mission, day');
      if (!n || !c) return;
      const earnings: Earning[] = [];
      for (let from = 0; ; from += 1000) { // the server answers with 1000 rows at most
        const { data: e, error: failed } = await db.from('earnings').select('id, day, amount, note').order('id').range(from, from + 999);
        if (failed) return;
        earnings.push(...(e ?? []).map((r) => ({ ...r, id: Number(r.id), amount: Number(r.amount) })));
        if ((e ?? []).length < 1000) break;
      }
      const { earnings: old, ...extra } = (n.extra ?? {}) as Partial<Local>;
      if (old?.length) { // entries from before they had their own table
        const have = new Set(earnings.map((e) => e.id));
        const add = old.filter((e) => !have.has(e.id));
        earnings.push(...add); earnings.sort((x, y) => x.id - y.id);
        if (add.length) push({ k: 'earn', list: add });
        push({ k: 'row', row: { extra } });
      }
      setParentOk(!!n.parent_consent_at);
      setS((x) => face({
        ...x, ...extra, earnings, proofs: Object.fromEntries(c.map((r) => [r.mission, r.day])), xp: n.xp, streak: n.streak, lastDay: n.last_day, shields: n.shields ?? 0, duo: n.shields !== undefined, ageBand: n.age_band, coachName: n.coach_name,
        name: n.display_name === 'Gründer' ? '' : n.display_name ?? '', // the database default is no name
        lang: n.locale as Lang, model: (n.business_model as Model | null) ?? x.model,
        aiConsent: !!n.ai_consent_at, done: c.map((r) => r.mission as number),
      }));
  };
  useEffect(() => {
    if (!supabase || !session || !ready) return;
    refresh().catch(() => {}).finally(() => setSyncedId(session.user.id));
  }, [session?.user.id, ready]);

  // a test plan chosen before the sign-in reaches the server as soon as there is an account
  useEffect(() => {
    if (supabase && session && (s.preview === 'pro' || s.preview === 'plus')) supabase.rpc('claim_test_pro').then(() => {}, () => {});
  }, [session?.user.id, s.preview]);

  // 3 days of Plus start with the account, a week for the first 100 of the launch; the server gives both once
  useEffect(() => {
    if (!supabase || !session || !ready) return;
    supabase.rpc('start_trial').then(({ data, error }) => { if (error) return;
      const old = now.current.trialEnd, more = !!data && !!old && Date.parse(data) - Date.parse(old) > 86400000; // the week came later: welcome again
      set({ trialEnd: data ?? null, ...(more ? { trialSeen: false } : {}) });
    }, () => {});
  }, [session?.user.id, ready]);

  // a dead connection must not hold the start screen: after 8 seconds the state on the phone is used
  useEffect(() => {
    if (!session || !ready || syncedId === session.user.id) return;
    const id = setTimeout(() => setSyncedId(session.user.id), 8000);
    return () => clearTimeout(id);
  }, [session?.user.id, ready, syncedId]);

  const set = (p: Partial<Local>) => {
    if (p.lang && p.sub === undefined) p = { ...p, sub: null }; // films follow the new app language
    const task = now.current.due; // a task of the old trade does not block the new one
    if (p.model && task && levelOf(task.id) === 2 && MODELS[Math.floor(task.id / 100) - 1] !== p.model) p = { ...p, due: null };
    const before = now.current;
    now.current = { ...before, ...p };
    setS((x) => ({ ...x, ...p }));
    const row: Record<string, unknown> = {};
    if (p.lang) row.locale = p.lang;
    if (p.coachName) row.coach_name = p.coachName;
    if (p.name) row.display_name = p.name;
    if (p.ageBand) row.age_band = p.ageBand;
    if (p.model) row.business_model = p.model;
    if (p.aiConsent !== undefined) row.ai_consent_at = p.aiConsent ? new Date().toISOString() : null;
    const urgent = Object.keys(row).length > 0;
    if (EXTRA.some((k) => p[k] !== undefined)) row.extra = extraOf(now.current);
    if (Object.keys(row).length) push({ k: 'row', row }, urgent);
    if (p.earnings) {
      const had = new Set(before.earnings.map((e) => e.id)), has = new Set(p.earnings.map((e) => e.id));
      const add = p.earnings.filter((e) => !had.has(e.id));
      if (add.length) push({ k: 'earn', list: add });
      before.earnings.filter((e) => !has.has(e.id)).forEach((e) => push({ k: 'unearn', id: e.id }));
    }
  };

  // counts at once on the phone; the server follows when it can be reached
  const complete = (mission: number, photo?: Photo, note?: string) => {
    if (now.current.done.includes(mission)) return;
    const day = dayKey();
    push({ k: 'mission', mission, day, note, photo, at: Date.now() }, true);
    const x = now.current;
    now.current = { ...x, done: [...x.done, mission], xp: x.xp + 50, ...moveFlame({ streak: x.streak, lastDay: x.lastDay, shields: x.shields, frozen: x.frozen }, day), proofs: { ...x.proofs, [mission]: day } };
    setS(now.current);
    if (x.due?.id === mission || now.current.frozen !== x.frozen) set({ due: x.due?.id === mission ? null : x.due, frozen: now.current.frozen });
  };

  const keepFlame = () => {
    const x = now.current, day = dayKey();
    if (x.lastDay === day) return;
    push({ k: 'keep', day }, true);
    now.current = { ...x, ...moveFlame({ streak: x.streak, lastDay: x.lastDay, shields: x.shields, frozen: x.frozen }, day) };
    setS(now.current);
    if (now.current.frozen !== x.frozen) set({ frozen: now.current.frozen });
  };

  const reset = async (fresh = false) => {
    await flush();
    await setAccount(null);
    setKnown(false);
    await supabase?.auth.signOut({ scope: 'local' }).catch(() => {});
    await scheduleReminders(null);
    setS(fresh ? initial : { ...initial, lang: s.lang });
    setParentOk(false);
    setSyncedId(null);
    seen.intro = false;
  };

  const t = (k: string) => (LANGS[s.lang] as Record<string, string>)[k] ?? k;

  const remind = (ask = false) => {
    const x = now.current, step = x.model ? nextStep(x.model, x.done, x.exams) : null;
    const say = (k: string) => (LANGS[x.lang] as Record<string, string>)[k] ?? k;
    const next = step?.kind === 'film' ? lesson(x.lang, step.id, say)?.title ?? '' : step ? say('exam') : '';
    const task = openTask({ course: x.model ?? 'L', done: x.done, exams: x.exams, due: x.due });
    // what was learned comes back as a reminder; before the first lesson it is the next one
    const known = x.done.length ? x.done : step?.kind === 'film' ? [step.id] : [];
    const tips = known.map((id) => lesson(x.lang, id, say)?.remember ?? '').filter(Boolean);
    return scheduleReminders({ due: task ? { day: task.day, title: lesson(x.lang, task.id, say)?.title ?? '' } : null, trialEnd: x.paid ? null : x.trialEnd, goal: x.goal, hour: x.remindHour, lastDay: x.lastDay, streak: x.streak, shields: x.shields, next, coach: x.coachName, tips, t: say }, ask);
  };
  // renew the reminders on start and whenever something they mention changes
  useEffect(() => { if (ready) remind(); }, [ready, s.goal, s.remindHour, s.lang, s.lastDay, s.shields, s.coachName, s.model, s.exams, s.trialEnd, s.due]);
  return <Ctx.Provider value={{ ...s, ready: ready && authReady, synced: !session || syncedId === session.user.id, session, known: known || !!session, parentOk, t, set, complete, keepFlame, remind, reset, refresh }}>{children}</Ctx.Provider>;
}
