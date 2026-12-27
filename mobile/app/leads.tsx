// Customers to win. Other people's names never leave the phone.
import { useState } from 'react';
import { View } from 'react-native';
import { Chips } from '../src/chips';
import { money } from '../src/goalcard';
import { addDays, dayKey, parseAmount, type Lead } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, C, Card, H, Input, P, Pressable, Screen, Title } from '../src/ui';

export default function Leads() {
  const { t, lang, leads, set } = useStore();
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const today = dayKey();
  const won = leads.filter((l) => l.stage === 2).length, closed = leads.filter((l) => l.stage > 1).length;
  const open = leads.filter((l) => l.stage < 2);
  const add = () => { set({ leads: [{ id: Date.now(), name: name.trim(), value: parseAmount(value), stage: 0, next: addDays(today, 3) }, ...leads] }); setName(''); setValue(''); };
  const change = (id: number, x: Partial<Lead>) => set({ leads: leads.map((l) => (l.id === id ? { ...l, ...x } : l)) });
  const list = [...leads].sort((a, b) => Number(a.stage > 1) - Number(b.stage > 1) || a.next.localeCompare(b.next));
  return (
    <Screen back gap={14}>
      <Title size={32}>{t('leadsT')}</Title>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1 }}><P dim small>{t('leadOpen')}</P><H size={24}>{money(open.reduce((a, l) => a + l.value, 0), lang)}</H></Card>
        <Card style={{ flex: 1 }}><P dim small>{t('leadRate')}</P><H size={24}>{closed ? `${Math.round((won / closed) * 100)} %` : '–'}</H></Card>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Input value={name} onChangeText={setName} maxLength={30} placeholder={t('leadName')} accessibilityLabel={t('leadName')} style={{ flex: 1.8, minWidth: 0 }} />
        <Input value={value} onChangeText={setValue} maxLength={10} keyboardType="decimal-pad" placeholder={t('leadValue')} accessibilityLabel={t('leadValue')} style={{ flex: 1, minWidth: 0 }} />
      </View>
      <Button title={t('leadAdd')} disabled={!name.trim()} onPress={add} />
      <P dim small>{t('leadNote')}</P>
      {list.length ? null : <P>{t('leadEmpty')}</P>}
      {list.map((l) => {
        const late = l.stage < 2 && l.next <= today;
        return (
          <Card key={l.id} style={{ gap: 10, borderColor: late ? C.warn : undefined, opacity: l.stage > 1 ? 0.7 : 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><P bold style={{ flex: 1 }}>{l.name}</P><P bold>{money(l.value, lang)}</P></View>
            {l.stage < 2 ? <P small style={{ color: late ? C.warn : C.sub }}>{late ? t('leadDue') : t('leadNext').replace('{d}', new Date(`${l.next}T12:00:00`).toLocaleDateString(lang, { day: 'numeric', month: 'short' }))}</P> : null}
            <Chips items={[0, 1, 2, 3].map((n) => [n, t(`st${n}`)] as [number, string])} value={l.stage} onChange={(stage) => change(l.id, { stage: stage as Lead['stage'], next: addDays(today, 3) })} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {late ? <Pressable accessibilityRole="button" onPress={() => change(l.id, { next: addDays(today, 3) })} style={{ minHeight: 40, justifyContent: 'center' }}><P small bold>{t('done')} ✓</P></Pressable> : <View />}
              <Pressable accessibilityRole="button" onPress={() => set({ leads: leads.filter((x) => x.id !== l.id) })} style={{ minHeight: 40, justifyContent: 'center' }}><P small dim>{t('delete')}</P></Pressable>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
