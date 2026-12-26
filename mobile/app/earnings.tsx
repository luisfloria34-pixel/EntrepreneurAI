import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { GoalCard, money } from '../src/goalcard';
import { dayKey, parseAmount } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Card, H, Input, P, Pressable, Screen, Title } from '../src/ui';

export default function Earnings() {
  const { t, lang, earnings, set } = useStore();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [show, setShow] = useState(50); // long lists open in steps
  const value = Math.round(parseAmount(amount) * 100) / 100;
  const sum = earnings.reduce((a, e) => a + e.amount, 0);
  const add = () => {
    set({ earnings: [...earnings, { id: Date.now(), day: dayKey(), amount: value, note: note.trim() }] });
    setAmount(''); setNote('');
  };
  return (
    <Screen back footer={earnings.length ? <Button title={t('shareBon')} onPress={() => router.push('/bon?kind=earn')} /> : undefined}>
      <Title size={32}>{t('earnings')}</Title>
      <H size={40}>{money(sum, lang)}</H>
      <GoalCard />
      <Input value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="€" maxLength={14} accessibilityLabel="€" />
      <Input value={note} onChangeText={setNote} placeholder={t('what')} maxLength={30} accessibilityLabel={t('what')} />
      <Button title={t('addEntry')} disabled={value <= 0 || value > 1_000_000} onPress={add} />
      <P dim small>{t('ownNote')}</P>
      {earnings.length ? null : <P dim>{t('noEarnings')}</P>}
      {earnings.slice(-show).reverse().map((e) => (
        <Card key={e.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}><P bold>{money(e.amount, lang)}</P><P dim small>{[e.note, new Date(`${e.day}T12:00:00`).toLocaleDateString(lang)].filter(Boolean).join(' · ')}</P></View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('delete')} onPress={() => set({ earnings: earnings.filter((x) => x.id !== e.id) })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <P dim>✕</P>
          </Pressable>
        </Card>
      ))}
      {earnings.length > show ? <Button variant="ghost" title={t('showMore')} onPress={() => setShow(show + 100)} /> : null}
    </Screen>
  );
}
