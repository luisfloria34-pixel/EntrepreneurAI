import { router } from 'expo-router';
import { View } from 'react-native';
import { dayKey, goalStats } from './lib/logic';
import { useStore } from './lib/store';
import { C, Card, H, P, Pressable, Silver } from './ui';

export const money = (n: number, lang: string) => n.toLocaleString(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 });

/** Goal with countdown and plain arithmetic */
export function GoalCard({ onPress }: { onPress?: () => void }) {
  const { t, lang, goal, earnings } = useStore();
  if (!goal) return (
    <Pressable accessibilityRole="button" onPress={() => router.push('/goal')}>
      <Card><P bold>{t('setGoal')} ›</P><P dim small>{t('goalSub')}</P></Card>
    </Pressable>
  );
  const earned = earnings.reduce((a, e) => a + e.amount, 0);
  const s = goalStats(goal, earned, dayKey());
  return (
    <Pressable accessibilityRole="button" onPress={onPress ?? (() => router.push('/goal'))}>
      <Card>
        <P dim small>{t('myGoal').toUpperCase()}</P>
        <H size={24}>{goal.text}</H>
        <P bold style={{ color: C.warn }}>{s.daysLeft ? t('daysLeft').replace('{n}', String(s.daysLeft)) : t('deadlineNow')}</P>
        {goal.amount ? (
          <>
            <View accessibilityLabel={`${s.percent}%`} style={{ height: 8, borderRadius: 4, backgroundColor: C.idle, overflow: 'hidden' }}>
              <Silver style={{ height: 8, width: `${s.percent}%` }} />
            </View>
            <P dim small>{t('earned')}: {money(earned, lang)} / {money(goal.amount, lang)}</P>
            {s.perMonth && s.daysLeft ? <P dim small>{t('perMonth').replace('{n}', money(s.perMonth, lang))}</P> : null}
          </>
        ) : null}
      </Card>
    </Pressable>
  );
}
