// Exam at the end of a chapter. No hints on the way; the next chapter opens with 8 of 10.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CoachBubble } from '../../src/coach';
import { lesson } from '../../src/content';
import { buildExam, NEED } from '../../src/exam';
import { chapterMissions, dayKey, examKey, mayOpen, rewardFor, running, type Chapter } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, goBack, H, Hero, Icon, IconTile, Option, P, Pressable, Rise, Screen, Segments, Title } from '../../src/ui';

export default function Exam() {
  const { t, lang, model, done, exams, reward, set } = useStore();
  const ch = Math.min(3, Math.max(1, Number(useLocalSearchParams<{ ch: string }>().ch) || 1)) as Chapter;
  const course = model ?? 'L';
  const plan = usePlan();
  const [won, setWon] = useState(false);
  const key = examKey(course, ch);
  const [asked, setAsked] = useState<ReturnType<typeof buildExam> | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const missing = chapterMissions(course, ch).filter((id) => !done.includes(id));
  const name = t(`lv${ch}`);

  if (missing.length) return (
    <Screen back footer={<Button title={t('toVideo')} onPress={() => router.replace(`/lesson/${missing[0]}`)} />}>
      <Hero icon="lock" title={t('exam')} sub={t('examFirst').replace('{n}', String(missing.length))} />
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
      const gift = ok ? rewardFor(course, ch, done, exams, new Date()) : null;
      const deal = gift && plan !== 'pro' ? gift : null; // Pro has everything already
      if (deal) setWon(true);
      if (ok) set({ ...(deal ? { reward: deal } : {}), exams: { ...exams, [key]: [dayKey(), Math.max(score, exams[key]?.[1] ?? 0)] } });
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
        {won && running(reward?.end) ? <>
          <Button title={t('dealSee')} onPress={() => router.replace('/paywall')} />
          <Button variant="link" title={t('letsGo')} onPress={() => router.dismissTo('/(tabs)')} />
        </> : <Button title={t(ch === 3 ? 'letsGo' : 'examNext')} onPress={() => (open ? router.dismissTo('/(tabs)') : router.replace('/paywall'))} />}
        <Button variant="link" title={t('shareBon')} onPress={() => router.push(`/bon?kind=exam&id=${ch}`)} />
      </>}>
        <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
          <Rise style={{ alignItems: 'center' }}><IconTile name="crown" size={96} silver /></Rise>
          <Rise delay={150}><Title size={38} center>{t('examPassed')}</Title></Rise>
          <Rise delay={300}><H center size={48}>{score} / {asked.length}</H></Rise>
          <Rise delay={450}><P center dim>{ch === 3 ? t('examAll') : `${open ? t('examOpen') : `${t('examNext')}:`} ${t(`lv${ch + 1}`)}`}</P></Rise>
          {won && running(reward?.end) ? <Rise delay={650}><Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: C.soft }}><IconTile name="gift" silver /><View style={{ flex: 1 }}><P bold>{t('dealWon')}</P><P small dim>{t('dealWonSub')}</P></View></Card></Rise> : null}
        </View>
      </Screen>
    );
  }
  const films = [...new Set(wrong.flatMap((q) => (q.mission ? [q.mission] : [])))];
  return (
    <Screen page="end" footer={<><Button title={t('againBtn')} onPress={again} /><Button variant="link" title={t('later')} onPress={goBack} /></>}>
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
