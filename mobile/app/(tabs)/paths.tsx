import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { courseInfo, lesson, position } from '../../src/content';
import { courseMissions, levelOf, nextMission } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { C, P, Screen, Silver, Title } from '../../src/ui';

const INDENT = [30, 90, 120, 70, 20];

export default function Paths() {
  const { t, lang, done, model } = useStore();
  const course = model ?? 'L';
  const all = courseMissions(course);
  const next = nextMission(course, done);
  const banner = (m: number, active: boolean) => (
    <Pressable key={m} accessibilityRole="button" disabled={m !== next && !done.includes(m)} onPress={() => router.push(`/lesson/${m}`)} style={{ backgroundColor: '#12244A', borderRadius: 20, paddingBottom: 5, opacity: active || done.includes(m) ? 1 : 0.55 }}>
      <View style={{ backgroundColor: active ? C.navy : '#152449', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 14 }}>
        <Text style={{ color: C.soft, fontSize: 13, fontWeight: '700' }}>{t('unit').replace('{n}', String(position(course, m)))}{done.includes(m) ? '  ✓' : ''}</Text>
        <Text style={{ color: C.text, fontSize: 20, fontWeight: '800' }}>{lesson(lang, m, t)?.title}</Text>
      </View>
    </Pressable>
  );
  return (
    <Screen tabs gap={14}>
      <Title>{t('tabPaths')}</Title>
      <Pressable accessibilityRole="button" onPress={() => router.push('/courses')} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6 }}>
        <P bold style={{ flex: 1 }}>{courseInfo(lang, course).name}</P><P dim small>{t('switch')} ›</P>
      </Pressable>
      {all.map((m, i) => (
        <View key={m} style={{ gap: 14 }}>
        {i === 0 || levelOf(all[i - 1]) !== levelOf(m) ? <P bold>{t(`lv${levelOf(m)}`)}</P> : null}
        {m !== next ? banner(m, false) : (
        <View style={{ gap: 26 }}>
          {banner(m, true)}
          {[0, 1, 2, 3, 4].map((s) => {
            const start = s === 0;
            return (
              <Pressable key={s} accessibilityRole="button" disabled={!start} onPress={() => router.push(`/lesson/${m}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginLeft: INDENT[s] }}>
                <View style={{ borderRadius: 34, paddingBottom: 6, backgroundColor: start ? '#7D8595' : '#14161D' }}>
                  {start
                    ? <Silver style={{ width: 66, height: 60, borderRadius: 33, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 24, color: C.ink }}>▶</Text></Silver>
                    : <View style={{ width: 66, height: 60, borderRadius: 33, backgroundColor: '#22252F', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 16, color: '#6B7280' }}>●</Text></View>}
                </View>
                <View style={{ flexShrink: 1 }}><P bold>{t(`s${s}`)}</P><P dim small>{t(`s${s}d`)}</P></View>
              </Pressable>
            );
          })}
        </View>
        )}
        </View>
      ))}
    </Screen>
  );
}
