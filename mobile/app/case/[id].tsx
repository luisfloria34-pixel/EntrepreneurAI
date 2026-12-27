import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { CoachBubble } from '../../src/coach';
import { answerOrder } from '../../src/content';
import { cases, FREE_CASES } from '../../src/content/cases';
import { dayKey } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { Button, Card, goBack, H, Hero, Option, P, Rise, Screen, Title } from '../../src/ui';

export default function CaseScreen() {
  const { t, lang, cases: solved, set, keepFlame } = useStore();
  const id = Number(useLocalSearchParams<{ id: string }>().id) || 0;
  const plan = usePlan();
  const [pick, setPick] = useState<number | null>(null);
  const all = cases(lang), c = all[id] ?? all[0];
  if (id >= FREE_CASES && plan === null) return (
    <Screen back footer={<Button title={t('plans')} onPress={() => router.push('/paywall')} />}><Hero icon="crown" title={c.title} sub={t('caseD')} /></Screen>
  );
  const choose = (i: number) => {
    if (pick !== null) return;
    setPick(i);
    if (!solved[id]) set({ cases: { ...solved, [id]: [dayKey(), i === 0] } }); // the first answer counts
    keepFlame();
    Haptics.notificationAsync(i === 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  const more = id + 1 < all.length;
  return (
    <Screen back page={`${id}${pick === null}`} gap={14} footer={pick === null ? undefined : <Button title={t('next')} onPress={() => (more ? (setPick(null), router.replace(`/case/${id + 1}`)) : goBack())} />}>
      <P dim small>{t('caseN').replace('{n}', String(id + 1)).replace('{m}', String(all.length))}</P>
      <Title size={32}>{c.title}</Title>
      {pick === null ? <>
        <Card style={{ padding: 18 }}><P>{c.story}</P></Card>
        <H size={22}>{c.ask}</H>
        {answerOrder(id + 1).map((i) => <Option key={i} title={c.options[i]} onPress={() => choose(i)} />)}
      </> : <>
        <CoachBubble mood={pick === 0 ? 'happy' : 'worried'} text={t(pick === 0 ? 'caseRight' : 'caseWrong')} />
        <Rise><Card style={{ padding: 18, gap: 8 }}><H size={26}>{c.options[0]}</H><P>{c.why}</P></Card></Rise>
        <Rise delay={120}><Card style={{ padding: 18, gap: 4 }}><P dim small>{t('caseRule')}</P><P bold>{c.rule}</P></Card></Rise>
        <Rise delay={240}><Card style={{ padding: 18, gap: 4 }}><P dim small>{t('caseDo')}</P><P bold>{c.todo}</P></Card></Rise>
      </>}
    </Screen>
  );
}
