// Business cases: a decision with real arithmetic. Row: title, story, question, right answer, two wrong ones, the maths, the rule, what to do
import ALL from './cases.json';

export type Case = { title: string; story: string; ask: string; options: string[]; why: string; rule: string; todo: string };
export const FREE_CASES = 3; // the others come with Plus and Pro
export const cases = (lang: string): Case[] => (ALL as Record<string, string[][]>)[lang].map(([title, story, ask, a, b, c, why, rule, todo]) => ({ title, story, ask, options: [a, b, c], why, rule, todo }));
