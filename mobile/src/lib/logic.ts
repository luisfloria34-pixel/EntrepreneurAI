// Pure logic, unit tested with node (no React imports).
export const MODELS = ['L', 'O', 'S', 'T', 'W', 'D', 'P', 'H', 'R', 'C'] as const;
export type Model = (typeof MODELS)[number];
export const BASICS = 7;
export const SPECIAL = 6;
export const PRO = 6;
export const MISSIONS = BASICS + SPECIAL + PRO;

/** Missions of a course: 7 shared basics (1-7), 6 lessons of the model (100 * course + n), 6 shared pro lessons (11-16). */
export const courseMissions = (model: Model) => [
  ...Array.from({ length: BASICS }, (_, i) => i + 1),
  ...Array.from({ length: SPECIAL }, (_, i) => 100 * (MODELS.indexOf(model) + 1) + i + 1),
  ...Array.from({ length: PRO }, (_, i) => 11 + i),
];
export const levelOf = (id: number): 1 | 2 | 3 => (id <= BASICS ? 1 : id > 100 ? 2 : 3);
export const nextMission = (model: Model, done: number[]) => courseMissions(model).find((m) => !done.includes(m));
export type Chapter = 1 | 2 | 3;
export const chapterMissions = (model: Model, ch: Chapter) => courseMissions(model).filter((m) => levelOf(m) === ch);
/** Passed exams: day and best score. Chapters 1 and 3 are shared by all courses, chapter 2 belongs to one. */
export type Exams = Record<string, [day: string, score: number]>;
export const examKey = (model: Model, ch: Chapter) => (ch === 2 ? `2${model}` : String(ch));
export const STEPS = MISSIONS + 3; // films plus one exam per chapter

/** What comes next: the first film without proof, or the exam that closes its chapter */
export type Step = { kind: 'film'; id: number; ch: Chapter } | { kind: 'exam'; ch: Chapter };
export function nextStep(model: Model, done: number[], exams: Exams): Step | null {
  for (const ch of [1, 2, 3] as const) {
    if (exams[examKey(model, ch)]) continue; // a passed exam closes the chapter, also for those who knew it all before
    const id = chapterMissions(model, ch).find((m) => !done.includes(m));
    if (id) return { kind: 'film', id, ch };
    return { kind: 'exam', ch };
  }
  return null;
}
/** The task of the last film: it counts until the end of `day`, and everything else waits for its proof */
export type Due = { id: number; day: string };
type Progress = { course: Model; done: number[]; exams: Exams; proofs: Record<number, string>; due: Due | null };
const closed = (x: Pick<Progress, 'course' | 'exams'>, id: number) => !!x.exams[examKey(id > 100 ? MODELS[Math.floor(id / 100) - 1] : x.course, levelOf(id))];
/** Does this film still ask for a proof? */
export const givesTask = (id: number, x: Pick<Progress, 'course' | 'done' | 'exams'>) => !!id && !x.done.includes(id) && !closed(x, id);
export const openTask = (x: Omit<Progress, 'proofs'>): Due | null => (x.due && givesTask(x.due.id, x) ? x.due : null);
/** One lesson a day: 'task' = a proof is missing, 'tomorrow' = today's lesson is done, 'later' = steps before it are missing */
export function gate(id: number, x: Progress, today: string): 'open' | 'task' | 'tomorrow' | 'later' {
  if (!givesTask(id, x)) return 'open';
  const task = openTask(x);
  if (task) return task.id === id ? 'open' : 'task';
  const step = nextStep(x.course, x.done, x.exams);
  if (step?.kind !== 'film' || step.id !== id) return 'later';
  return Object.values(x.proofs).includes(today) ? 'tomorrow' : 'open';
}
/** Hours and minutes until midnight */
export function leftToday(now: Date) {
  const min = Math.max(1, Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 60000));
  return { h: Math.floor(min / 60), m: min % 60 };
}
export const stepsDone = (model: Model, done: number[], exams: Exams) =>
  ([1, 2, 3] as const).reduce((sum, ch) => { const all = chapterMissions(model, ch); return sum + (exams[examKey(model, ch)] ? all.length + 1 : all.filter((m) => done.includes(m)).length); }, 0);

/** Chapter 1 is free. Plus opens the whole chosen course, Pro all ten. */
export const mayOpen = (plan: 'plus' | 'pro' | null | undefined, ch: Chapter, own: boolean) =>
  ch === 1 || plan === 'pro' || plan === undefined || (plan === 'plus' && (own || ch === 3));
export const doneInCourse = (model: Model, done: number[]) => courseMissions(model).filter((m) => done.includes(m)).length;

type Weights = Partial<Record<Model, number>>[][];
const rank = (answers: number[], weights: Weights) => {
  const score = Object.fromEntries(MODELS.map((m) => [m, 0])) as Record<Model, number>;
  answers.forEach((a, i) => {
    for (const [k, v] of Object.entries(weights[i]?.[a] ?? {})) score[k as Model] += v as number;
  });
  return [...MODELS].sort((a, b) => score[b] - score[a]);
};

export const matchModel = (answers: number[], weights: Weights): Model => rank(answers, weights)[0];

/** Best and second model, plus the answers that spoke for the best one */
export function explainModel(answers: number[], weights: Weights) {
  const [top, second] = rank(answers, weights);
  const reasons = answers
    .map((a, i) => ({ key: `w${i}${a}`, points: weights[i]?.[a]?.[top] ?? 0 }))
    .filter((r) => r.points > 0).sort((a, b) => b.points - a.points).slice(0, 3).map((r) => r.key);
  return { top, second, reasons };
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const diffDays = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export function nextStreak(streak: number, last: string | null, day: string): number {
  return moveFlame({ streak, lastDay: last, shields: 0, frozen: [] }, day).streak;
}
export type FlameState = { streak: number; lastDay: string | null; shields: number; frozen: string[] };
/** The same rule as move_flame on the server: a missed day costs a shield instead of the flame, every 7 days bring one, two at most */
export function moveFlame(x: FlameState, day: string): FlameState {
  if (!x.lastDay) return { ...x, streak: 1, lastDay: day };
  const missed = diffDays(x.lastDay, day) - 1;
  if (missed < 0) return x;
  if (missed > x.shields) return { ...x, streak: 1, lastDay: day, frozen: [] };
  const streak = x.streak + 1, shields = x.shields - missed;
  const saved = Array.from({ length: missed }, (_, i) => addDays(x.lastDay!, i + 1));
  return { streak, lastDay: day, shields: streak % 7 ? shields : Math.min(2, shields + 1), frozen: [...x.frozen, ...saved].slice(-10) };
}
/** What each of the last days was: done, saved by a shield, or nothing */
export function flameDay(x: FlameState, day: string): 'done' | 'saved' | null {
  if (!x.lastDay || day > x.lastDay) return null;
  if (x.frozen.includes(day)) return 'saved';
  return diffDays(day, x.lastDay) - x.frozen.filter((f) => f > day).length < x.streak ? 'done' : null;
}

/** Streak still alive? (done today or yesterday, or covered by shields) */
export const liveStreak = (streak: number, last: string | null, today: string, shields = 0) =>
  last && diffDays(last, today) <= 1 + shields ? streak : 0;
/** Would the flame go out tonight? */
export const lastChance = (last: string | null, today: string, shields = 0) => !!last && diffDays(last, today) > shields;

export type Goal = { text: string; start: string; end: string; amount: number; why?: number };

/** Same day n months later, clamped to the month's last day */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const last = new Date(y, m - 1 + months + 1, 0).getDate();
  return dayKey(new Date(y, m - 1 + months, Math.min(d, last), 12));
}

/** Plain arithmetic about a goal, no forecast */
export function goalStats(goal: Goal, earned: number, today: string) {
  const daysLeft = Math.max(0, diffDays(today, goal.end));
  const open = Math.max(0, goal.amount - earned);
  const months = Math.max(1, Math.ceil(daysLeft / 30.44));
  return {
    daysLeft,
    perMonth: goal.amount ? Math.ceil(open / months) : 0,
    percent: goal.amount ? Math.min(100, Math.floor((earned / goal.amount) * 100)) : 0,
  };
}

/** Spaced repetition: a learned question comes back after 1, 3, 7, 14, 30 days; a miss starts over. */
export type Review = Record<number, [box: number, due: string]>;
const INTERVALS = [1, 3, 7, 14, 30];
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n, 12));
}
export const dueReviews = (done: number[], proofs: Record<number, string>, review: Review, today: string) =>
  done.filter((m) => (review[m]?.[1] ?? (proofs[m] ? addDays(proofs[m], INTERVALS[0]) : today)) <= today);
export function nextReview(old: Review[number] | undefined, right: boolean, today: string): Review[number] {
  const box = right ? Math.min(INTERVALS.length - 1, (old?.[0] ?? 0) + 1) : 0;
  return [box, addDays(today, INTERVALS[box])];
}

/** What the flame earns: a lower price on the yearly plans, for as long as the streak lives. The first step also needs the exam of chapter 1. */
export const TIERS = [{ need: 7, off: 30, exam: true }, { need: 30, off: 50, exam: false }] as const;
export type Off = 0 | (typeof TIERS)[number]['off'];
const reached = (x: (typeof TIERS)[number], live: number, exams: Exams) => live >= x.need && (!x.exam || !!exams['1']);
export const streakDeal = (live: number, exams: Exams): Off => TIERS.reduce<Off>((best, x) => (reached(x, live, exams) ? x.off : best), 0);
/** The next discount: days left, 0 = only the exam is missing */
export function nextTier(live: number, exams: Exams): { off: Off; left: number } | null {
  const now = streakDeal(live, exams), x = TIERS.find((y) => y.off > now);
  return x ? { off: x.off, left: Math.max(0, x.need - live) } : null;
}

/** The next certificate and how many steps are missing, the exam included */
export function stepsToCert(model: Model, done: number[], exams: Exams): { ch: Chapter; left: number } | null {
  const ch = ([1, 2, 3] as const).find((c) => !exams[examKey(model, c)]);
  return ch ? { ch, left: chapterMissions(model, ch).filter((m) => !done.includes(m)).length + 1 } : null;
}

/** The numbers of the own business: per sale and per month */
export type Biz = { price: number; cost: number; hours: number; sales: number; fixed: number; ads: number; buys: number };
export type Lead = { id: number; name: string; value: number; stage: 0 | 1 | 2 | 3; next: string }; // contact, offer, won, lost
export function bizStats(b: Biz) {
  const unit = b.price - b.cost, month = b.fixed + b.ads, profit = unit * b.sales - month;
  const breakEven = unit > 0 ? Math.ceil(month / unit - 1e-9) : null;
  const buys = Math.max(1, b.buys), time = b.hours * b.sales;
  // what a change of 10 percent brings, everything else unchanged
  const levers = [
    { kind: 'price' as const, gain: b.price * b.sales * 0.1 }, { kind: 'sales' as const, gain: unit * b.sales * 0.1 },
    { kind: 'cost' as const, gain: b.cost * b.sales * 0.1 }, { kind: 'fixed' as const, gain: month * 0.1 },
  ];
  return {
    unit, profit, breakEven, margin: b.price ? (unit / b.price) * 100 : 0, perHour: time ? profit / time : null,
    missing: breakEven === null ? 0 : Math.max(0, breakEven - b.sales),
    cac: b.ads && b.sales ? b.ads / (b.sales / buys) : null, worth: unit * buys, // cost to win a customer, and what the customer brings
    lever: levers.reduce((a, x) => (x.gain > a.gain ? x : a)),
    mayLose: unit > 0 ? Math.floor((b.price * 0.1) / (unit + b.price * 0.1) * 100 + 1e-9) : 0, // buyers in percent that a 10 percent higher price may cost
  };
}

/** Reads an amount the way people type it: 3,50 · 3.50 · 1.000,50 · 1,000.50 · 1.000 · 3,50 € */
export function parseAmount(text: string): number {
  const s = text.replace(/[^\d.,]/g, '');
  const at = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
  if (at < 0) return Number(s) || 0;
  const mark = s[at], other = mark === ',' ? '.' : ',';
  const head = s.slice(0, at), tail = s.slice(at + 1);
  const grouped = !s.includes(other) && (head.includes(mark) || (tail.length === 3 && /^[1-9]\d{0,2}$/.test(head)));
  return Number(grouped ? s.replace(/[.,]/g, '') : `${head.replace(/[.,]/g, '')}.${tail}`) || 0;
}

/** Did a request fail because there is no (usable) connection? */
export function isOffline(e: unknown): boolean {
  const x = e as { name?: string; message?: string; status?: number; code?: string } | null;
  if (!x) return false;
  return x.status === 0 || /FetchError|AbortError|TimeoutError/.test(x.name ?? '') || /network|failed to fetch|fetch failed|abort|timed? ?out|could not connect|offline/i.test(x.message ?? '');
}

export const running = (end: string | null | undefined, now = Date.now()) => !!end && Date.parse(end) > now;
export const daysUntil = (end: string, now = Date.now()) => Math.max(0, Math.ceil((Date.parse(end) - now) / 86400000));

/** What the coach says today. He gives the task, waits for the proof and notices when something is wrong. */
export type CoachSays = { key: 'cl_first' | 'cl_done' | 'cl_risk' | 'cl_back' | 'cl_exam' | 'cl_goal' | 'cl_go' | 'cl_all' | 'cl_due' | 'cl_shield'; mood: Mood };
export type Mood = 'calm' | 'happy' | 'worried';
export function coachLine(x: { step: Step | null; done: number; streak: number; lastDay: string | null; hasGoal: boolean; proof?: boolean; task?: boolean; shields?: number }, now: Date): CoachSays {
  const today = dayKey(now), live = liveStreak(x.streak, x.lastDay, today, x.shields);
  if (x.task) return { key: 'cl_due', mood: now.getHours() >= 18 ? 'worried' : 'calm' };
  if (!x.step) return { key: 'cl_all', mood: 'happy' };
  // a training keeps the flame, but the task of the day is still open
  if (x.lastDay === today && x.proof !== false) return x.step.kind === 'exam' ? { key: 'cl_exam', mood: 'happy' } : { key: 'cl_done', mood: 'happy' };
  if (!x.done) return { key: 'cl_first', mood: 'calm' };
  if (live > 0 && x.lastDay !== today && now.getHours() >= 18) return { key: lastChance(x.lastDay, today, x.shields) ? 'cl_risk' : 'cl_shield', mood: 'worried' };
  if (!live) return { key: 'cl_back', mood: 'calm' };
  if (x.step.kind === 'exam') return { key: 'cl_exam', mood: 'calm' };
  return { key: x.hasGoal && now.getDate() % 2 ? 'cl_goal' : 'cl_go', mood: 'calm' };
}

export type Reminders = { trialEnd?: string | null; goal: Goal | null; hour: number | null; lastDay: string | null; streak: number; shields?: number; next: string; coach: string; tips: string[]; due?: { day: string; title: string } | null; t: (k: string) => string };
const QUIET = 5; // days without opening the app until the reminders stop by themselves
/** What will be sent when. Pure, so it can be tested. Every message teaches something, two a day at most, and after QUIET days there is a goodbye instead of more noise. */
export function planned({ trialEnd, goal, hour, lastDay, streak, shields = 0, next, coach, tips, due, t }: Reminders, now: Date): { date: Date; title: string; body: string }[] {
  if (hour === null) return [];
  const today = dayKey(now), out: { date: Date; title: string; body: string }[] = [];
  const at = (day: string, h: number, min = 0) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, h, min); };
  const add = (date: Date, title: string, body: string) => { if (date > now) out.push({ date, title: title.replace('{c}', coach), body }); };
  const ends = due?.day === today; // the open task ends tonight, that is the one message that counts
  for (let i = 0; i <= QUIET; i++) {
    const day = addDays(today, i), date = at(day, hour);
    if (day === lastDay || (ends && !i && hour >= 17)) continue;
    if (i === QUIET) add(date, t('quietT'), t('quietB'));
    else if (goal && day <= goal.end && i % 2) add(date, t('notifTitle'), t('notifBody').replace('{g}', goal.text).replace('{n}', String(goalStats(goal, 0, day).daysLeft)));
    else if (!next) continue;
    else if (tips.length) add(date, t('tipT'), t('tipB').replace('{r}', tips[(now.getDate() + i) % tips.length]).replace('{v}', next));
    else add(date, t('notifNextT'), t('notifNext').replace('{v}', next));
  }
  if (ends && due) add(at(today, 19, 30), t('dueT'), t('dueB').replace('{v}', due.title));
  // the evening on which the flame would really go out, shields included
  const days = liveStreak(streak, lastDay, today, shields);
  const last = lastDay ? addDays(lastDay, 1 + shields) : today;
  if (days > 0 && hour < 20 && !(ends && last === today)) add(at(last, 20, 30), t('notifStreakT').replace('{n}', String(days)), t('notifStreak'));
  // the day before the trial ends, so nobody is surprised
  if (trialEnd) add(new Date(Date.parse(trialEnd) - 86400000), t('trialSoonT'), t('trialSoon'));
  return out;
}
