// All video lessons, one course at a time.
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Chips } from '../src/chips';
import { courseInfo, lesson } from '../src/content';
import { courseMissions, dayKey, gate, levelOf, mayOpen, MODELS } from '../src/lib/logic';
import { usePlan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { C, Card, Icon, IconTile, P, Pressable, Screen, Title } from '../src/ui';

export default function Videos() {
  const { t, lang, model, videoAt, done, exams, proofs, due } = useStore();
  const [at, setAt] = useState(MODELS.indexOf(model ?? 'L')); // -1 = every film of every course
  const course = MODELS[at] ?? model ?? 'L';
  const plan = usePlan();
  const row = (id: number, title = lesson(lang, id, t)?.title, c = course) => {
    const paid = !id || mayOpen(plan, levelOf(id), c === (model ?? 'L'));
    const open = paid && (videoAt[id] === -1 || gate(id, { course: c, done, exams, proofs, due }, dayKey()) === 'open');
    return (
    <Pressable key={id} accessibilityRole="button" onPress={() => router.push(open ? `/video/${id}?c=${c}` : paid ? `/lesson/${id}` : '/paywall')}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 }}><IconTile name={open ? 'play' : 'lock'} silver={open} /><P bold style={{ flex: 1 }}>{title}</P>{videoAt[id] === -1 ? <Icon name="check" color={C.soft} /> : <Icon name="next" size={18} color={C.sub} />}</Card>
    </Pressable>
    );
  };
  return (
    <Screen back gap={10}>
      <Title>{t('videosT')}</Title>
      <P dim small>{t('videosSub')}</P>
      <Chips line items={[[-1, t('allVideos')] as [number, string], ...MODELS.map((m, i) => [i, courseInfo(lang, m).name] as [number, string])]} value={at} onChange={setAt} />
      {/* the trade's own films come first: the shared ones look the same in every course */}
      {(at < 0 ? MODELS : [course]).map((m) => (
        <View key={m} style={{ gap: 10, marginTop: 8 }}>
          <P bold>{courseInfo(lang, m).name}</P>
          {courseMissions(m).filter((id) => levelOf(id) === 2).map((id) => row(id, undefined, m))}
        </View>
      ))}
      <View style={{ gap: 10, marginTop: 16 }}>
        <P dim small>{t('forAll')}</P>
        {row(0, t('learnHow'))}
      </View>
      {([1, 3] as const).map((lv) => (
        <View key={lv} style={{ gap: 10, marginTop: 8 }}>
          <P bold>{t(`lv${lv}`)}</P>
          {courseMissions(course).filter((id) => levelOf(id) === lv).map((id) => row(id))}
        </View>
      ))}
    </Screen>
  );
}
