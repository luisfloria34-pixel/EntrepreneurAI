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
  if (!last) return 1;
  const d = diffDays(last, day);
  return d <= 0 ? streak : d === 1 ? streak + 1 : 1;
}

/** Streak still alive? (done today or yesterday) */
export const liveStreak = (streak: number, last: string | null, today: string) =>
  last && diffDays(last, today) <= 1 ? streak : 0;

export type Goal = { text: string; start: string; end: string; amount: number };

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

/** Discount rewards. The server checks the same limits (migration 0006). */
export const REWARDS = [
  { id: 's7', kind: 'streak', need: 7, off: 20 },
  { id: 'x500', kind: 'xp', need: 500, off: 30 },
  { id: 's30', kind: 'streak', need: 30, off: 50 },
] as const;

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
