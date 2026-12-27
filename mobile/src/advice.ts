// What the numbers say, in one or two sentences
import { money } from './goalcard';
import { bizStats, type Biz } from './lib/logic';
import { useStore } from './lib/store';

export function useAdvice(draft?: Biz): string {
  const { t, lang, biz } = useStore();
  const b = draft ?? biz;
  if (!b || !b.price) return '';
  const s = bizStats(b), m = (n: number) => money(Math.round(n), lang);
  if (s.unit <= 0) return t('dLoss');
  if (!b.sales) return '';
  if (s.missing > 0) return t('dUnder').replace('{n}', String(s.missing));
  if (s.cac !== null && s.cac > s.worth) return t('dCac').replace('{a}', m(s.cac)).replace('{b}', m(s.worth));
  const line = t({ price: 'dPrice', sales: 'dSales', cost: 'dCost', fixed: 'dFixed' }[s.lever.kind]).replace('{x}', m(s.lever.gain));
  return s.lever.kind === 'price' ? `${line} ${t('dPriceLose').replace('{p}', String(s.mayLose))}` : line;
}
