// Shown once a day: reminds the user what they are working for.
import { router } from 'expo-router';
import { View } from 'react-native';
import { Avatar } from '../src/avatars';
import { lesson } from '../src/content';
import { GoalCard } from '../src/goalcard';
import { nextMission } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Card, P, Screen, Title } from '../src/ui';

export default function TodayGoal() {
  const { t, lang, goal, model, done, avatar } = useStore();
  const id = nextMission(model ?? 'L', done);
  const next = id ? lesson(lang, id, t) : null;
  return (
    <Screen footer={<>
      <Button title={t('letsGo')} onPress={() => (id ? router.replace(`/lesson/${id}`) : router.back())} />
      <Button variant="link" title={t('later')} onPress={() => router.back()} />
    </>}>
      <View style={{ marginTop: 24, gap: 16 }}>
        <Avatar id={avatar} size={120} />
        <Title size={32} center>{t('todayGoal')}</Title>
        {goal ? <GoalCard /> : null}
        {next ? <Card><P dim small>{t('todayStep')}</P><P bold>{next.title}</P><P dim>{next.task}</P></Card> : null}
      </View>
    </Screen>
  );
}
