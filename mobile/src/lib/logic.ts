export type Model = 'L' | 'O' | 'D' | 'R' | 'C';
export const MISSIONS = 7;

export function matchModel(answers: number[], weights: Partial<Record<Model, number>>[][]): Model {
  const score: Record<Model, number> = { L: 0, O: 0, D: 0, R: 0, C: 0 };
  answers.forEach((a, i) => {
    for (const [k, v] of Object.entries(weights[i]?.[a] ?? {})) score[k as Model] += v as number;
  });
  return (Object.keys(score) as Model[]).sort((a, b) => score[b] - score[a])[0];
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

/** Best and second model, plus the answers that spoke for the best one */
export function explainModel(answers: number[], weights: Partial<Record<Model, number>>[][]) {
  const score: Record<Model, number> = { L: 0, O: 0, D: 0, R: 0, C: 0 };
  answers.forEach((a, i) => {
    for (const [k, v] of Object.entries(weights[i]?.[a] ?? {})) score[k as Model] += v as number;
  });
  const [top, second] = (Object.keys(score) as Model[]).sort((a, b) => score[b] - score[a]);
  const reasons = answers
    .map((a, i) => ({ key: `w${i}${a}`, points: weights[i]?.[a]?.[top] ?? 0 }))
    .filter((r) => r.points > 0).sort((a, b) => b.points - a.points).slice(0, 3).map((r) => r.key);
  return { top, second, reasons };
}
