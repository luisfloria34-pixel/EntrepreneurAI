// Everything the app writes to the server goes through this queue. It is kept on the phone,
// so nothing is lost without a connection: it is sent as soon as there is one again.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayKey, isOffline } from './logic';
import { supabase } from './supabase';

export type Entry = { id: number; day: string; amount: number; note: string };
export type Photo = { uri: string; type: string };
type Op =
  | { k: 'row'; row: Record<string, unknown> }
  | { k: 'mission'; mission: number; day: string; note?: string; photo?: Photo; at: number }
  | { k: 'keep'; day: string; streak?: number }
  | { k: 'earn'; list: Entry[] }
  | { k: 'unearn'; id: number };
type Box = { uid: string | null; ops: Op[] };

const KEY = 'todo.v1';
let box: Box = { uid: null, ops: [] };
let running: Promise<boolean> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const opened = AsyncStorage.getItem(KEY).then((v) => { if (v) box = JSON.parse(v); }).catch(() => {});
const keep = () => { AsyncStorage.setItem(KEY, JSON.stringify(box)).catch(() => {}); };

/** The account of this phone, also known while the session cannot be renewed (no network) */
export const account = async () => { await opened; return box.uid; };
export async function setAccount(uid: string | null) {
  await opened;
  if (box.uid !== uid) { box = { uid, ops: [] }; keep(); }
}

export function push(op: Op, soon = false) {
  opened.then(() => {
    if (!box.uid) return; // guest: progress stays on the phone and moves over at the sign-in
    const last = box.ops[box.ops.length - 1];
    // the first entry may be on its way right now, so only later ones are merged
    if (op.k === 'row' && last?.k === 'row' && box.ops.length > (running ? 1 : 0)) last.row = { ...last.row, ...op.row };
    else box.ops.push(op);
    keep();
    later(soon ? 0 : 1200);
  });
}
const later = (ms: number) => { if (timer) clearTimeout(timer); timer = setTimeout(() => { timer = null; flush(); }, ms); };

async function send(op: Op, uid: string): Promise<{ error: unknown }> {
  const db = supabase!;
  if (op.k === 'row') return db.from('profiles').update(op.row).eq('id', uid);
  if (op.k === 'unearn') return db.from('earnings').delete().eq('id', op.id);
  if (op.k === 'earn') {
    for (let i = 0; i < op.list.length; i += 500) {
      const { error } = await db.from('earnings').upsert(op.list.slice(i, i + 500).map(({ id, day, amount, note }) => ({ id, day, amount, note })), { onConflict: 'user_id,id' });
      if (error) return { error };
    }
    return { error: null };
  }
  if (op.k === 'keep') {
    const keep = (day: string) => db.rpc('keep_streak', { p_day: day, p_start: op.streak ?? null });
    const r = await keep(op.day);
    return r.error?.message === 'bad_day' && !op.streak ? keep(dayKey()) : r; // was offline for days
  }
  let path: string | null = null;
  if (op.photo) {
    const file = await fetch(op.photo.uri).then((r) => r.arrayBuffer()).catch(() => null); // gone from the phone: the mission still counts
    if (file) {
      path = `${uid}/${op.mission}-${op.at}.${op.photo.type.split('/')[1]}`;
      const { error } = await db.storage.from('proofs').upload(path, file, { contentType: op.photo.type });
      if (error && isOffline(error)) return { error };
      if (error && !/exists/i.test(error.message)) path = null;
    }
  }
  const done = (day: string) => db.rpc('complete_mission', { p_mission: op.mission, p_day: day, p_proof: path, p_note: op.note ?? null });
  const r = await done(op.day);
  return r.error?.message === 'bad_day' ? done(dayKey()) : r; // was offline for days
}

/** Sends what is waiting. Resolves to true when nothing is left. */
export function flush(): Promise<boolean> {
  running ??= (async () => {
    await opened;
    if (!supabase || !box.uid) return true;
    if (!box.ops.length) return true;
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.id !== box.uid) return false;
    const mine = box;
    while (box === mine && box.ops.length) {
      let error: unknown = null;
      try { ({ error } = await send(box.ops[0], box.uid!)); } catch (e) { error = e; }
      if (box !== mine) return false; // signed out meanwhile
      if (error && isOffline(error)) { later(20000); return false; }
      box.ops.shift(); // sent, or refused for good
      keep();
    }
    return box === mine;
  })().catch(() => false).finally(() => { running = null; });
  return running;
}
