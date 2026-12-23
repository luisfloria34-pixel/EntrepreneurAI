// Course content. Sources: content/*.txt, built with scripts_build.py
import { BASICS, courseMissions, MODELS, type Model } from '../lib/logic';
import de from './de.json';
import en from './en.json';
import es from './es.json';
import fr from './fr.json';
import pt from './pt.json';

const ALL = { de, en, fr, es, pt } as Record<string, Record<string, string[][]>>;

export function courseInfo(lang: string, model: Model) {
  const [name, short, first, risk, price, customers, legal] = ALL[lang][model][0];
  return { name, short, first, risk, price, customers, legal };
}

export type LessonData = { title: string; learn: string; example: string; remember: string; question: string; options: string[]; why: string; task: string };

/** Lesson of a mission id. options[0] is the right answer. */
export function lesson(lang: string, id: number, t: (k: string) => string): LessonData | null {
  if (id >= 1 && id <= BASICS) return {
    title: t(`l${id}t`), learn: t(`l${id}l`), example: t(`l${id}e`), remember: t(`l${id}r`), question: t(`l${id}z`),
    options: [t(`l${id}o1`), t(`l${id}o0`), t(`l${id}o2`)], why: t(`l${id}w`), task: t(`l${id}k`),
  };
  const row = id > 100 ? ALL[lang][MODELS[Math.floor(id / 100) - 1]]?.[id % 100] : ALL[lang].X[id - 10];
  if (!row) return null;
  const [title, learn, example, remember, question, a, b, c, task] = row;
  return { title, learn, example, remember, question, options: [a, b, c], why: remember, task };
}

/** Answers in a mixed but stable order; 0 is the right one */
export const answerOrder = (id: number) => [0, 1, 2].map((k) => (k + id + Math.floor(id / 100)) % 3);

export const position = (model: Model, id: number) => courseMissions(model).indexOf(id) + 1;
