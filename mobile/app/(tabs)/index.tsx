import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { dayKey, liveStreak, MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, H, P, Screen } from '../../src/ui';

const OFFSET = [0, 60, 90, 60, 0, -60, -90];

export default function Today() {
  const { t, streak, lastDay, xp, done, model } = useStore();
  const all = Array.from({ length: MISSIONS }, (_, i) => i + 1);
  const next = all.find((m) => !done.includes(m));
  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <H>🔥 {liveStreak(streak, lastDay, dayKey())}</H>
        <P dim>{xp} XP</P>
      </View>
      {model ? <P dim>{t(`m${model}`)}</P> : <Button ghost title={t('best')} onPress={() => router.push('/quiz')} />}
      {next ? (
        <Card>
          <P dim>{t('mission')} {next} / {MISSIONS}</P>
          <H>{t(`l${next}t`)}</H>
          <Button title={t('start')} onPress={() => router.push(`/lesson/${next}`)} />
        </Card>
      ) : <Card><P>{t('allDone')}</P></Card>}
      <P dim>{t('path')}</P>
      {all.map((m) => {
        const ok = done.includes(m), open = ok || m === next;
        return (
          <View key={m} style={{ alignItems: 'center', transform: [{ translateX: OFFSET[m - 1] }] }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`${t('mission')} ${m}`} disabled={!open} onPress={() => router.push(`/lesson/${m}`)}
              style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? '#C8CED8' : open ? '#1F3A6E' : C.navy, borderWidth: m === next ? 3 : 0, borderColor: C.text }}>
              <Ionicons name={ok ? 'checkmark' : open ? 'play' : 'lock-closed'} size={28} color={ok ? '#08090C' : open ? C.text : C.sub} />
            </Pressable>
            <Text style={{ color: open ? C.text : C.sub, marginTop: 4, fontSize: 13 }}>{t(`l${m}t`)}</Text>
          </View>
        );
      })}
    </Screen>
  );
}
