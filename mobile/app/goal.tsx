import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { addMonths, dayKey, parseAmount } from '../src/lib/logic';
import { Chips, HOURS } from '../src/chips';
import { useStore } from '../src/lib/store';
import { Button, C, goBack, Input, Option, P, Screen, Title } from '../src/ui';

export default function GoalScreen() {
  const { t, set, remind, goal, remindHour } = useStore();
  const first = useLocalSearchParams<{ first?: string }>().first === '1';
  const [text, setText] = useState(goal?.text ?? '');
  const [months, setMonths] = useState(goal ? 0 : 12);
  const [amount, setAmount] = useState(goal?.amount ? String(goal.amount) : '');
  const [hour, setHour] = useState<number | null>(remindHour);
  const [denied, setDenied] = useState(false);

  const leave = (saved = false) => (first ? router.push(saved ? '/why' : '/look?first=1') : goBack());
  const save = async () => {
    const today = dayKey();
    const next = {
      text: text.trim(),
      start: goal?.start ?? today,
      end: months ? addMonths(today, months) : goal!.end,
      ...(goal?.why === undefined ? {} : { why: goal.why }),
      amount: Math.min(100_000_000, Math.max(0, Math.round(parseAmount(amount)))),
    };
    set({ goal: next, remindHour: hour, goalSeen: today });
    const ok = await remind(true);
    if (!ok && hour !== null && !denied) return setDenied(true);
    leave(true);
  };

  return (
    <Screen back={!first} footer={<>
      <Button title={t(denied ? 'letsGo' : 'saveGoal')} disabled={text.trim().length < 3} onPress={denied ? () => leave(true) : save} />
      {first && !denied ? <Button variant="link" title={t('skip')} onPress={() => leave()} /> : null}
    </>}>
      <Title size={34}>{t('goalTitle')}</Title>
      <P dim>{t('goalSub')}</P>
      <Input value={text} onChangeText={setText} placeholder={t('goalPh')} maxLength={60} accessibilityLabel={t('goalTitle')} />
      <View style={{ gap: 8 }}>{[0, 1, 2, 3].map((n) => <Option key={n} title={t(`gp${n}`)} on={text === t(`gp${n}`)} onPress={() => setText(t(`gp${n}`))} />)}</View>
      <P bold>{t('until')}</P>
      <Chips items={[3, 6, 12, 24].map((n) => [n, t('monthsN').replace('{n}', String(n))] as [number, string])} value={months} onChange={setMonths} />
      <P bold>{t('amount')}</P>
      <Input value={amount} onChangeText={setAmount} keyboardType="decimal-pad" maxLength={14} accessibilityLabel={t('amount')} />
      <P bold>{t('remindDaily')}</P>
      <Chips<number | null> items={[...HOURS.map((h) => [h, `${h}:00`] as [number, string]), [null, t('remindOff')]]} value={hour} onChange={setHour} />
      {denied ? <><P style={{ color: C.warn }}>{t('notifDenied')}</P><Button variant="ghost" title={t('phoneSettings')} onPress={() => { Linking.openSettings().catch(() => {}); }} /></> : null}
    </Screen>
  );
}
