import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { useStore } from '../src/lib/store';
import { Button, Card, H, Option, P, Screen, Segments, Title } from '../src/ui';

const N = 6;

export default function Training() {
  const { t, keepFlame } = useStore();
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const end = n >= N;
  const choose = (i: number) => {
    setPick(i);
    Haptics.notificationAsync(i === 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  return (
    <Screen back page={n} footer={<>
      <Button title={t(end ? 'againBtn' : 'next')} disabled={!end && pick !== 0} onPress={() => { if (n + 1 === N) keepFlame(); setN(end ? 0 : n + 1); setPick(null); }} />
      <Button variant="link" title={t('withAi')} onPress={() => router.navigate('/chat?mode=sales')} />
    </>}>
      <Title size={32}>{t('training')}</Title>
      <Segments count={N} filled={Math.min(N, n + 1)} />
      {end ? <H center>{t('trainDone')}</H> : (
        <>
          <P dim>{t('trainSub')}</P>
          <Card><H size={24}>{t(`ob${n}`)}</H></Card>
          {[0, 1, 2].map((k) => (k + n + 1) % 3).map((i) => <Option key={`${n}-${i}`} title={t(`ob${n}${'abc'[i]}`)} on={pick === i} onPress={() => choose(i)} />)}
          {pick === null ? null : <Card><P><P bold>{t(pick === 0 ? 'right' : 'wrong')} </P>{pick === 0 ? t(`ob${n}w`) : ''}</P></Card>}
        </>
      )}
    </Screen>
  );
}
