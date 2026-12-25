import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { courseInfo, lesson, position } from '../../src/content';
import { GoalCard } from '../../src/goalcard';
import { courseMissions, doneInCourse, levelOf, MISSIONS, nextMission } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { C, IconTile, Navy, P, Screen, Silver, Title } from '../../src/ui';

export default function Plan() {
  const { t, lang, done, model } = useStore();
  const course = model ?? 'L';
  const all = courseMissions(course);
  const next = nextMission(course, done);
  return (
    <Screen tabs gap={10}>
      <Title>{t('yourPlan')}</Title>
      <Silver style={{ borderRadius: 22, padding: 18, gap: 4 }}>
        <Text style={{ color: C.ink, fontSize: 44, fontWeight: '800' }}>{Math.round((doneInCourse(course, done) / MISSIONS) * 100)}%</Text>
        <Text style={{ color: C.ink, fontSize: 15, fontWeight: '800' }}>{courseInfo(lang, course).name}</Text>
      </Silver>
      <GoalCard />
      {all.map((m, i) => {
        const ok = done.includes(m);
        return (
          <View key={m} style={{ gap: 10 }}>
          {i === 0 || levelOf(all[i - 1]) !== levelOf(m) ? <P bold style={{ marginTop: 8 }}>{t(`lv${levelOf(m)}`)}</P> : null}
          <Pressable accessibilityRole="button" disabled={!ok && m !== next} onPress={() => router.push(`/lesson/${m}`)} style={{ opacity: ok || m === next ? 1 : 0.6 }}>
            <Navy style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: 18, overflow: 'hidden', borderWidth: m === next ? 1 : 0, borderColor: C.soft }}>
              {ok ? <IconTile name="check" size={40} silver /> : m === next ? <IconTile name="play" size={40} /> : <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(31,58,110,0.6)', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.soft, fontWeight: '800' }}>{position(course, m)}</Text></View>}
              <View style={{ flex: 1 }}>
                <P bold>{lesson(lang, m, t)?.title}</P>
                <P dim small>{ok ? t('done') : m === next ? `${t('today')} · ${t('min10')}` : t('open')}</P>
              </View>
            </Navy>
          </Pressable>
          </View>
        );
      })}
    </Screen>
  );
}
