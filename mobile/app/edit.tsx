import { useState } from 'react';
import { CoachForm } from '../src/coachform';
import { useStore } from '../src/lib/store';
import { Button, goBack, Input, P, Screen, Title } from '../src/ui';

export default function Edit() {
  const { t, set, session, name, coachName, tone } = useStore();
  const [me, setMe] = useState(name);
  const [coach, setCoach] = useState(coachName);
  const [tn, setTn] = useState(tone);
  return (
    <Screen back footer={<Button title={t('save')} disabled={!coach.trim()} onPress={() => { set({ coachName: coach.trim(), tone: tn, ...(me.trim() ? { name: me.trim() } : {}) }); goBack(); }} />}>
      <Title size={32}>{t('editProfile')}</Title>
      {session ? <><P bold>{t('displayName')}</P><Input value={me} onChangeText={setMe} maxLength={30} accessibilityLabel={t('displayName')} /></> : null}
      <CoachForm name={coach} setName={setCoach} tone={tn} setTone={setTn} />
    </Screen>
  );
}
