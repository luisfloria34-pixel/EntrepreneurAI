import { router } from 'expo-router';
import { View } from 'react-native';
import { courseInfo, lesson, position } from '../../src/content';
import { chapterMissions, dayKey, examKey, gate, mayOpen, nextStep, STEPS, stepsDone, type Chapter } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { C, Icon, P, Pressable, Screen, Segments, Silver, Text, Title, type IconName } from '../../src/ui';
import { tone } from '../../src/look';

const INDENT = [30, 90, 120, 70, 20];
const NODES: [IconName, string, string][] = [['play', 'watch', 'videosSub'], ['hand', 's2', 's2d'], ['camera', 'sendPhoto', 'proofOpen'], ['bolt', 's4', 's4d']];

export default function Paths() {
  const { t, lang, done, exams, model, proofs, due, known, refresh } = useStore();
  const course = model ?? 'L';
  const step = nextStep(course, done, exams);
  const next = step?.kind === 'film' ? step.id : 0;
  const locked = !!next && gate(next, { course, done, exams, proofs, due }, dayKey()) !== 'open';
  const plan = usePlan();
  const banner = (ch: Chapter, m: number, active: boolean) => {
    const ok = m ? done.includes(m) : !!exams[examKey(course, ch)]; // m = 0: the exam of the chapter
    const open = mayOpen(plan, ch, true);
    const free = open && (!m || !!exams[examKey(course, ch)]); // an exam can be tried early, films of a passed chapter stay open
    return (
    <Pressable key={m} accessibilityRole="button" disabled={open && !active && !ok && !free} onPress={() => router.push(!open && !ok ? '/paywall' : m ? `/lesson/${m}` : `/exam/${ch}`)} style={{ backgroundColor: tone('#12244A'), borderRadius: 20, paddingBottom: 5, opacity: active || ok ? 1 : free ? 0.8 : 0.55 }}>
      <View style={{ backgroundColor: active ? C.navy : tone('#152449'), borderRadius: 20, paddingHorizontal: 18, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
        <Text style={{ color: C.soft, fontSize: 13, fontWeight: '700' }}>{m ? t('unit').replace('{n}', String(position(course, m))) : t('examShort')}</Text>
        <Text style={{ color: C.text, fontSize: 20, fontWeight: '800' }}>{m ? lesson(lang, m, t)?.title : t('exam')}</Text>
        </View>
        {ok ? <Icon name="check" color={C.soft} /> : active ? (m ? null : <Icon name="crown" color={C.soft} />) : free ? <Icon name={m ? 'play' : 'crown'} size={18} color={C.sub} /> : <Icon name="lock" size={18} color={C.sub} />}
      </View>
    </Pressable>
    );
  };
  return (
    <Screen tabs="paths" gap={14} onRefresh={known ? refresh : undefined}>
      <Title>{t('tabPaths')}</Title>
      <Pressable accessibilityRole="button" onPress={() => router.push('/courses')} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6 }}>
        <P bold style={{ flex: 1 }}>{courseInfo(lang, course).name}</P><P dim small>{t('switch')} ›</P>
      </Pressable>
      <Segments count={STEPS} filled={stepsDone(course, done, exams)} height={6} silver />
      {([1, 2, 3] as Chapter[]).map((ch) => (
        <View key={ch} style={{ gap: 14 }}>
        <P bold>{t(`lv${ch}`)}</P>
        {chapterMissions(course, ch).map((m) => m !== next ? banner(ch, m, false) : (
        <View key={m} style={{ gap: 26 }}>
          {banner(ch, m, true)}
          {NODES.map(([icon, title, sub], s) => {
            const start = s === 0;
            return (
              <Pressable key={s} accessibilityRole="button" disabled={!start} onPress={() => router.push(mayOpen(plan, ch, true) ? `/lesson/${m}` : '/paywall')} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginLeft: INDENT[s] }}>
                <View style={{ borderRadius: 34, paddingBottom: 6, backgroundColor: start ? '#7D8595' : tone('#0F1630') }}>
                  {start
                    ? <Silver style={{ width: 66, height: 60, borderRadius: 33, alignItems: 'center', justifyContent: 'center' }}><Icon name={locked ? 'lock' : 'play'} size={26} color={C.ink} /></Silver>
                    : <View style={{ width: 66, height: 60, borderRadius: 33, backgroundColor: tone('#1B2440'), alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={24} color={tone(tone('#7F8CAB'))} /></View>}
                </View>
                <View style={{ flexShrink: 1 }}><P bold>{t(title)}</P><P dim small>{t(sub)}</P></View>
              </Pressable>
            );
          })}
        </View>
        ))}
        {banner(ch, 0, step?.kind === 'exam' && step.ch === ch)}
        </View>
      ))}
    </Screen>
  );
}
