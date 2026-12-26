import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { BonShot, useShareBon, type BonData } from '../src/bon';
import { courseInfo, lesson } from '../src/content';
import { money } from '../src/goalcard';
import { dayKey, examKey, goalStats, liveStreak, MODELS, type Chapter, type Model } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, P, Screen } from '../src/ui';

const date = (day: string, lang: string) => new Date(`${day}T12:00:00`).toLocaleDateString(lang);

export default function BonScreen() {
  const { t, lang, exams, goal, earnings, done, proofs, streak, lastDay, xp, model } = useStore();
  const p = useLocalSearchParams<{ kind?: string; id?: string }>();
  const today = dayKey();
  const sum = earnings.reduce((a, e) => a + e.amount, 0);
  const days = liveStreak(streak, lastDay, today);
  const streakRow: [string, string] = ['Streak', String(days)];

  let data: BonData;
  if (p.kind === 'goal' && goal) {
    data = {
      kind: t('bonGoal'), title: goal.text,
      rows: [[t('bonUntil'), date(goal.end, lang)], ...(goal.amount ? [[t('bonAmount'), money(goal.amount, lang)] as [string, string]] : [])],
      total: [t('daysLeft').replace('{n}', String(goalStats(goal, sum, today).daysLeft)), ''], foot: streakRow,
    };
  } else if (p.kind === 'earn') {
    data = {
      kind: t('bonEarn'), title: t('earnings'),
      rows: earnings.slice(-8).map((e, i) => [`${i + 1}. ${e.note || date(e.day, lang)}`, money(e.amount, lang)]),
      total: [t('sumLabel'), money(sum, lang)], foot: [t('bonDate'), date(today, lang)],
    };
  } else if (p.kind === 'exam') {
    const ch = (Number(p.id) || 1) as Chapter;
    const [day, score] = exams[examKey(model ?? 'L', ch)] ?? [today, 0];
    data = { kind: t('exam').toUpperCase(), title: t('examPassed'), rows: [[t('bonDate'), date(day, lang)], [t('bonModelL'), courseInfo(lang, model ?? 'L').name]], total: [t(`lv${ch}`), `${score} / 10`], foot: streakRow };
  } else if (p.kind === 'model') {
    const m = (MODELS.includes(p.id as Model) ? p.id : model ?? 'L') as Model;
    const c = courseInfo(lang, m);
    data = { kind: t('bonModel'), title: c.name, rows: [[t('bonFirst'), c.first]], total: ['XP', String(xp)], foot: streakRow };
  } else {
    const id = Number(p.id) || done[done.length - 1] || 1;
    const l = lesson(lang, id, t);
    const nr = Math.max(1, done.indexOf(id) + 1);
    data = {
      kind: `${t('reward')} · #${String(nr).padStart(3, '0')}`, title: l?.title ?? '',
      rows: [[t('bonDate'), date(proofs[id] ?? today, lang)], [t('bonModelL'), courseInfo(lang, model ?? 'L').name], [t('proofDone'), '✓']],
      total: [t('total'), '+50 XP'], foot: streakRow,
    };
  }
  const { ref, share } = useShareBon(data);
  return (
    <Screen sheet back footer={<Button title={t('shareBon')} onPress={share} />}>
      <View style={{ marginHorizontal: 6 }}><BonShot ref={ref} data={data} /></View>
      <P dim small center>{t('bonTap')}</P>
    </Screen>
  );
}
