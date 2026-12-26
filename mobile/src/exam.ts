// The exam at the end of a chapter: one question for every film of the chapter, filled up to ten with
// words (chapters 1 and 2) or customer objections (chapter 3).
import { lesson } from './content';
import { chapterMissions, type Chapter, type Model } from './lib/logic';
import type { Lang } from './lib/store';

export type Question = { ask: string; options: string[]; mission?: number }; // options[right] is correct
export type Asked = Question & { right: number };
export const NEED = 8;

const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

export function buildExam(model: Model, chapter: Chapter, lang: Lang, t: (k: string) => string): Asked[] {
  const own = chapterMissions(model, chapter).flatMap((id): Question[] => {
    const l = lesson(lang, id, t);
    return l ? [{ ask: l.question, options: l.options, mission: id }] : [];
  });
  const words = chapter === 1 ? [0, 1, 2] : [3, 4, 5, 6];
  const extra: Question[] = chapter === 3
    ? [0, 1, 2, 3].map((n) => ({ ask: `${t('examCustomer')} ${t(`ob${n}`)}`, options: ['a', 'b', 'c'].map((k) => t(`ob${n}${k}`)) }))
    : words.map((n) => ({ ask: t('examWord').replace('{w}', t(`g${n}`)), options: [n, (n + 5) % 18, (n + 11) % 18].map((k) => t(`g${k}d`)) }));
  return shuffle([...own, ...extra]).map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), right: order.indexOf(0) };
  });
}
