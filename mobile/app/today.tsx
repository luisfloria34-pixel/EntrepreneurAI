// Shown once a day: reminds the user what they are working for.
import { router } from 'expo-router';
import { View } from 'react-native';
import { Avatar } from '../src/avatars';
import { lesson } from '../src/content';
import { GoalCard } from '../src/goalcard';
import { nextStep } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Card, P, Screen, Title } from '../src/ui';

export default function TodayGoal() {
  const { t, lang, goal, model, done, exams, avatar } = useStore();
  const step = nextStep(model ?? 'L', done, exams);
  const film = step?.kind === 'film' ? lesson(lang, step.id, t) : null;
  const go = () => (!step ? router.back() : router.replace(step.kind === 'exam' ? `/exam/${step.ch}` : `/lesson/${step.id}`));
  return (
    <Screen footer={<>
      <Button title={t('letsGo')} onPress={go} />
      <Button variant="link" title={t('later')} onPress={() => router.back()} />
    </>}>
      <View style={{ marginTop: 24, gap: 16 }}>
        <Avatar id={avatar} size={120} />
        <Title size={32} center>{t('todayGoal')}</Title>
        {goal ? <GoalCard /> : null}
        {step ? <Card><P dim small>{t('todayStep')}</P><P bold>{film?.title ?? t('exam')}</P><P dim>{film?.task ?? t(`lv${step.ch}`)}</P></Card> : null}
      </View>
    </Screen>
  );
}
