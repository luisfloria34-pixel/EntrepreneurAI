import { router } from 'expo-router';
import { View } from 'react-native';
import { dayKey, liveStreak, MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, H, P, Screen } from '../../src/ui';

export default function Today() {
  const { t, streak, lastDay, xp, done } = useStore();
  const all = Array.from({ length: MISSIONS }, (_, i) => i + 1);
  const next = all.find((m) => !done.includes(m));
  return (
    <Screen>
      <H>🔥 {liveStreak(streak, lastDay, dayKey())} {t('streakDays')}</H>
      <P dim>{xp} XP</P>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {all.map((m) => <View key={m} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: done.includes(m) ? '#C8CED8' : C.navy }} />)}
      </View>
      {next ? (
        <Card>
          <P dim>{t('mission')} {next} / {MISSIONS}</P>
          <H>{t(`l${next}t`)}</H>
          <Button title={t('start')} onPress={() => router.push(`/lesson/${next}`)} />
        </Card>
      ) : <Card><P>{t('allDone')}</P></Card>}
    </Screen>
  );
}
