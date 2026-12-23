// All video lessons in one place, whatever course is chosen.
import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { lesson } from '../src/content';
import { courseMissions } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Card, P, Screen, Title } from '../src/ui';

export default function Videos() {
  const { t, lang, videoAt } = useStore();
  return (
    <Screen back gap={10}>
      <Title>{t('videosT')}</Title>
      <P dim small>{t('videosSub')}</P>
      {courseMissions('R').map((id, n) => (
        <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/video/${id}?c=R`)}>
          <Card><P bold>▶  {n + 1}. {lesson(lang, id, t)?.title}{videoAt[id] === -1 ? '  ✓' : ''}</P></Card>
        </Pressable>
      ))}
    </Screen>
  );
}
