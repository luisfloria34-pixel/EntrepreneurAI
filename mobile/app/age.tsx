import { router } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';
import { OPERATOR } from '../src/legal';
import { useStore } from '../src/lib/store';
import { Button, H, Hero, P, Screen } from '../src/ui';

export default function Age() {
  const { t, set } = useStore();
  const [young, setYoung] = useState(false);
  const choose = (ageBand: 'under16' | '16plus') => { set({ ageBand }); ageBand === 'under16' ? setYoung(true) : router.replace('/'); };
  if (young) return (
    <Screen footer={<Button title={t('next')} onPress={() => router.replace('/')} />}>
      <H>{t('parentTitle')}</H>
      <P>{t('parentText')}</P>
      <Button variant="ghost" title={OPERATOR.email} onPress={() => Linking.openURL(`mailto:${OPERATOR.email}`)} />
    </Screen>
  );
  return (
    <Screen footer={<><Button title={t('over16')} onPress={() => choose('16plus')} /><Button variant="ghost" title={t('under16')} onPress={() => choose('under16')} /></>}>
      <Hero icon="user" title={t('age')} sub={t('ageSub')} />
    </Screen>
  );
}
