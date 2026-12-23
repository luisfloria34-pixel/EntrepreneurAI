// All video lessons, one course at a time.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Chips } from '../src/chips';
import { courseInfo, lesson } from '../src/content';
import { courseMissions, levelOf, MODELS } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Card, P, Screen, Title } from '../src/ui';

export default function Videos() {
  const { t, lang, model, videoAt } = useStore();
  const [at, setAt] = useState(MODELS.indexOf(model ?? 'L'));
  const course = MODELS[at];
  const row = (id: number, title?: string) => (
    <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/video/${id}?c=${course}`)}>
      <Card><P bold>▶  {title}{videoAt[id] === -1 ? '  ✓' : ''}</P></Card>
    </Pressable>
  );
  return (
    <Screen back gap={10}>
      <Title>{t('videosT')}</Title>
      <P dim small>{t('videosSub')}</P>
      <Chips items={MODELS.map((m, i) => [i, courseInfo(lang, m).name] as [number, string])} value={at} onChange={setAt} />
      {row(0, t('learnHow'))}
      {([1, 2, 3] as const).map((lv) => (
        <View key={lv} style={{ gap: 10, marginTop: 8 }}>
          <P bold>{t(`lv${lv}`)}</P>
          {courseMissions(course).filter((id) => levelOf(id) === lv).map((id) => row(id, lesson(lang, id, t)?.title))}
        </View>
      ))}
    </Screen>
  );
}
