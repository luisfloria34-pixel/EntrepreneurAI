import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { CoachForm } from '../src/coachform';
import type { Model } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Screen, Title } from '../src/ui';

export default function NameCoach() {
  const { t, set, coachName, coachAvatar, tone: savedTone } = useStore();
  const { model = 'L' } = useLocalSearchParams<{ model: Model }>();
  const [name, setName] = useState(coachName);
  const [tone, setTone] = useState(savedTone);
  const [avatar, setAvatar] = useState(coachAvatar);
  return (
    <Screen back footer={<Button title={t('start')} disabled={!name.trim()} onPress={() => { set({ model, coachName: name.trim(), tone, coachAvatar: avatar }); router.push('/goal?first=1'); }} />}>
      <Title size={34}>{t('nameCoach')}</Title>
      <CoachForm name={name} setName={setName} tone={tone} setTone={setTone} avatar={avatar} setAvatar={setAvatar} />
    </Screen>
  );
}
