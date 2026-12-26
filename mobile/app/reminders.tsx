import { useState } from 'react';
import { Linking } from 'react-native';
import { Chips, HOURS } from '../src/chips';
import { sample } from '../src/lib/remind';
import { useStore } from '../src/lib/store';
import { Button, C, goBack, Hero, P, Screen } from '../src/ui';

export default function RemindersScreen() {
  const { t, set, remind, remindHour } = useStore();
  const [hour, setHour] = useState<number | null>(remindHour);
  const [note, setNote] = useState<'' | 'notifDenied' | 'notifSent'>('');
  const save = async () => {
    set({ remindHour: hour });
    if ((await remind(true)) || hour === null) goBack();
    else setNote('notifDenied');
  };
  const test = async () => setNote((await sample(t('notifTestT'), t('notifTest'))) ? 'notifSent' : 'notifDenied');
  return (
    <Screen sheet back footer={<><Button title={t('save')} onPress={save} /><Button variant="ghost" title={t('notifTry')} onPress={test} /></>}>
      <Hero icon="bell" title={t('remindDaily')} sub={t('remindSub')} />
      <Chips<number | null> items={[...HOURS.map((h) => [h, `${h}:00`] as [number, string]), [null, t('remindOff')]]} value={hour} onChange={setHour} />
      {note ? <P style={note === 'notifDenied' ? { color: C.warn } : undefined}>{t(note)}</P> : null}
      {note === 'notifDenied' ? <Button variant="ghost" title={t('phoneSettings')} onPress={() => { Linking.openSettings().catch(() => {}); }} /> : null}
    </Screen>
  );
}
