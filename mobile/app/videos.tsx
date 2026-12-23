// All video lessons in one place, whatever course is chosen.
import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { lesson } from '../src/content';
import { courseMissions } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Card, P, Screen, Title } from '../src/ui';

export default function Videos() {
  const { t, videoPos } = useStore();
  return (
    <Screen back gap={10}>
      <Title>{t('videosT')}</Title>
      {courseMissions('R').map((id, n) => (
        <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/video/${id}?c=R`)}>
          <Card><P bold>▶  {n + 1}. {lesson('de', id, t)?.title}{videoPos[id] === -1 ? '  ✓' : ''}</P></Card>
        </Pressable>
      ))}
    </Screen>
  );
}
