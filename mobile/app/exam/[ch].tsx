// Exam at the end of a chapter. No hints on the way; the next chapter opens with 8 of 10.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { certHref } from '../../src/certificate';
import { CoachBubble } from '../../src/coach';
import { lesson } from '../../src/content';
import { buildExam, NEED } from '../../src/exam';
import { chapterMissions, dayKey, examKey, mayOpen, type Chapter } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useFlame } from '../../src/flamecard';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, Flame, goBack, H, Hero, Icon, IconTile, Option, P, Pressable, Rise, Screen, Segments, Title } from '../../src/ui';
import { Mascot } from '../../src/mascot';

export default function Exam() {
  const { t, lang, model, done, exams, set, keepFlame } = useStore();
  const ch = Math.min(3, Math.max(1, Number(useLocalSearchParams<{ ch: string }>().ch) || 1)) as Chapter;
  const course = model ?? 'L';
  const plan = usePlan();
  const { off } = useFlame();
  const key = examKey(course, ch);
  const [asked, setAsked] = useState<ReturnType<typeof buildExam> | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const missing = chapterMissions(course, ch).filter((id) => !done.includes(id));
  const name = t(`lv${ch}`);

  const [skip, setSkip] = useState(false); // knows it already: straight to the exam
  if (missing.length && !skip && !exams[key]) return (
    <Screen back footer={<><Button title={t('toVideo')} onPress={() => router.replace(`/lesson/${missing[0]}`)} />{mayOpen(plan, ch, true) ? <Button variant="ghost" title={t('skipBtn')} onPress={() => setSkip(true)} /> : null}</>}>
      <Hero icon="lock" title={t('exam')} sub={`${t('examFirst').replace('{n}', String(missing.length))}\n\n${t('skipT')}`} />
    </Screen>
  );

  if (!asked) return (
    <Screen back footer={<Button title={t('examStart')} onPress={() => setAsked(buildExam(course, ch, lang, t))} />}>
      <Hero icon="crown" title={t('exam')} sub={`${name}\n\n${t('examRules')}${exams[key] ? `\n\n${t('examPassed')} ${exams[key][1]} / 10` : ''}`} />
    </Screen>
  );

  const n = picks.length;
  if (n < asked.length) {
    const q = asked[n];
    const next = () => {
      const all = [...picks, pick!];
      setPicks(all); setPick(null);
      if (all.length < asked.length) return;
      const score = all.filter((p, i) => p === asked[i].right).length;
      const ok = score >= NEED;
      if (ok) {
        set({ exams: { ...exams, [key]: [exams[key]?.[0] ?? dayKey(), Math.max(score, exams[key]?.[1] ?? 0)] } }); // the certificate keeps its first day
        keepFlame();
      }
      Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
    };
    return (
      <Screen back page={n} footer={<Button title={t(n + 1 === asked.length ? 'examEnd' : 'next')} disabled={pick === null} onPress={next} />}>
        <P dim small>{t('exam').toUpperCase()} · {n + 1} / {asked.length}</P>
        <Segments count={asked.length} filled={n} height={6} silver />
        <H size={28}>{q.ask}</H>
        {q.options.map((o, i) => <Option key={`${n}-${i}`} title={o} on={pick === i} onPress={() => setPick(i)} />)}
      </Screen>
    );
  }

  const wrong = asked.filter((q, i) => picks[i] !== q.right);
  const score = asked.length - wrong.length;
  const again = () => { setAsked(buildExam(course, ch, lang, t)); setPicks([]); setPick(null); };
  if (score >= NEED) {
    const open = ch === 3 || mayOpen(plan, (ch + 1) as Chapter, true);
    return (
      <Screen page="end" footer={<>
        <Button title={t('certGet')} onPress={() => router.push(certHref({ ch, model: course }))} />
        <Button variant="ghost" title={t(ch === 3 ? 'letsGo' : 'examNext')} onPress={() => (open ? router.dismissTo('/(tabs)') : router.replace('/paywall'))} />
      </>}>
        <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
          <Mascot size={190} mood="happy" />
          <Rise delay={150}><Title size={38} center>{t('examPassed')}</Title></Rise>
          <Rise delay={300}><H center size={48}>{score} / {asked.length}</H></Rise>
          <Rise delay={450}><P center dim>{ch === 3 ? t('examAll') : `${open ? t('examOpen') : `${t('examNext')}:`} ${t(`lv${ch + 1}`)}`}</P></Rise>
          {off && plan !== 'pro' ? <Rise delay={650}><Pressable accessibilityRole="button" onPress={() => router.push('/paywall')}><Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: C.warn }}><Flame size={34} /><View style={{ flex: 1 }}><P bold>{t('flWon').replace('{p}', String(off))}</P><P small dim>{t('dealSee')}</P></View><Icon name="next" size={18} /></Card></Pressable></Rise> : null}
        </View>
      </Screen>
    );
  }
  const films = [...new Set(wrong.flatMap((q) => (q.mission ? [q.mission] : [])))];
  return (
    <Screen page="end" footer={<><Button title={t('againBtn')} onPress={again} /><Button variant="link" title={t('later')} onPress={goBack} /></>}>
      <Mascot size={150} mood="worried" />
      <Title size={34}>{t('examFailed')}</Title>
      <H size={48}>{score} / {asked.length}</H>
      <CoachBubble mood="worried" text={t('cl_fail')} />
      <P dim>{t('examNeed')}</P>
      {films.length ? <P bold>{t('examWatch')}</P> : null}
      {films.map((id) => (
        <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/video/${id}?c=${course}`)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 }}><IconTile name="play" silver /><P bold style={{ flex: 1 }}>{lesson(lang, id, t)?.title}</P><Icon name="next" size={18} /></Card>
        </Pressable>
      ))}
    </Screen>
  );
}
