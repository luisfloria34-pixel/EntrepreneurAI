import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { Model } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Card, H, Input, P, Screen } from '../src/ui';

export default function Result() {
  const { t, set } = useStore();
  const { model = 'L' } = useLocalSearchParams<{ model: Model }>();
  const [name, setName] = useState('Max');
  return (
    <Screen footer={<Button title={t('begin')} disabled={!name.trim()} onPress={() => { set({ model, coachName: name.trim() }); router.replace('/(tabs)'); }} />}>
      <P dim>{t('best')}</P>
      <H>{t(`m${model}`)}</H>
      <P>{t(`m${model}s`)}</P>
      <Card><P dim>{t('firstStep')}</P><P>{t(`m${model}t`)}</P></Card>
      <P>{t('nameCoach')}</P>
      <Input value={name} onChangeText={setName} maxLength={20} />
      <P dim>{t('askParents')}</P>
    </Screen>
  );
}
