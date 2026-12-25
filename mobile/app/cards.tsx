import { useState } from 'react';
import { Pressable } from 'react-native';
import { useStore } from '../src/lib/store';
import { Button, Card, H, IconTile, P, Screen, Segments, Title } from '../src/ui';

const WORDS = 18;

export default function Cards() {
  const { t } = useStore();
  const [n, setN] = useState(0);
  const [flipped, setFlipped] = useState(false);
  return (
    <Screen back footer={<Button title={t('next')} onPress={() => { setN((n + 1) % WORDS); setFlipped(false); }} />}>
      <Title size={32}>{t('cards')}</Title>
      <Segments count={WORDS} filled={n + 1} height={5} />
      <Pressable accessibilityRole="button" onPress={() => setFlipped(!flipped)}>
        <Card style={{ minHeight: 380, gap: 16, alignItems: 'center', justifyContent: 'center' }}>
          <IconTile name={flipped ? 'bulb' : 'cards'} size={56} silver />
          <H center size={flipped ? 24 : 34}>{t(flipped ? `g${n}d` : `g${n}`)}</H>
          <P dim small>{t('tapFlip')}</P>
        </Card>
      </Pressable>
    </Screen>
  );
}
