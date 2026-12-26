import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { courseInfo, lesson, position } from '../../src/content';
import { GoalCard } from '../../src/goalcard';
import { chapterMissions, examKey, mayOpen, nextStep, STEPS, stepsDone, type Chapter } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { C, IconTile, Navy, P, Pressable, Screen, Silver, Text, Title } from '../../src/ui';
import { tone } from '../../src/look';

export default function Plan() {
  const { t, lang, done, exams, model } = useStore();
  const course = model ?? 'L';
  const step = nextStep(course, done, exams);
  const next = step?.kind === 'film' ? step.id : 0;
  const plan = usePlan();
  return (
    <Screen tabs gap={10}>
      <Title>{t('yourPlan')}</Title>
      <Silver style={{ borderRadius: 22, padding: 18, gap: 4 }}>
        <Text style={{ color: C.ink, fontSize: 44, fontWeight: '800' }}>{Math.round((stepsDone(course, done, exams) / STEPS) * 100)}%</Text>
        <Text style={{ color: C.ink, fontSize: 15, fontWeight: '800' }}>{courseInfo(lang, course).name}</Text>
      </Silver>
      <GoalCard />
      {([1, 2, 3] as Chapter[]).map((ch) => {
        const open = mayOpen(plan, ch, true);
        const passed = exams[examKey(course, ch)];
        const ready = step?.kind === 'exam' && step.ch === ch;
        const row = (key: string, ok: boolean, now: boolean, title: string, sub: string, mark: React.ReactNode, go: () => void) => (
          <Pressable key={key} accessibilityRole="button" disabled={open && !ok && !now} onPress={open || ok ? go : () => router.push('/paywall')} style={{ opacity: ok || now ? 1 : 0.6 }}>
            <Navy style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: 18, overflow: 'hidden', borderWidth: now ? 1 : 0, borderColor: C.soft }}>
              {ok ? <IconTile name="check" size={40} silver /> : !open ? <IconTile name="lock" size={40} /> : mark}
              <View style={{ flex: 1 }}><P bold>{title}</P><P dim small>{sub}</P></View>
            </Navy>
          </Pressable>
        );
        return (
          <View key={ch} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}><P bold style={{ flex: 1 }}>{t(`lv${ch}`)}</P>{open ? null : <P small bold style={{ color: C.soft }}>Plus</P>}</View>
            {chapterMissions(course, ch).map((m) => {
              const ok = done.includes(m);
              return row(String(m), ok, m === next, lesson(lang, m, t)?.title ?? '', ok ? t('done') : m === next ? `${t('today')} · ${t('min10')}` : t('open'),
                m === next ? <IconTile name="play" size={40} /> : <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: tone('rgba(31,58,110,0.6)'), alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.soft, fontWeight: '800' }}>{position(course, m)}</Text></View>,
                () => router.push(`/lesson/${m}`));
            })}
            {row(`e${ch}`, !!passed, ready, t('exam'), passed ? `${t('examPassed')} · ${passed[1]} / 10` : t('examShort'), <IconTile name="crown" size={40} />, () => router.push(`/exam/${ch}`))}
          </View>
        );
      })}
    </Screen>
  );
}
