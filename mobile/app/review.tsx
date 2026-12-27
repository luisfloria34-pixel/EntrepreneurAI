// Spaced repetition of learned questions. A missed question comes back at the end of the round.
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { answerOrder, lesson } from '../src/content';
import { dayKey, dueReviews, nextReview } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Card, goBack, H, Option, P, Screen, Segments, Title } from '../src/ui';

const ROUND = 8;

export default function ReviewScreen() {
  const { ready } = useStore();
  return ready ? <Round /> : null;
}

function Round() {
  const { t, lang, done, proofs, review, set, keepFlame } = useStore();
  const [queue, setQueue] = useState(() => dueReviews(done, proofs, review, dayKey()).slice(0, ROUND));
  const [total] = useState(queue.length);
  const [missed, setMissed] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [failedNow, setFailedNow] = useState(false);
  const id = queue[0];
  const l = id === undefined ? null : lesson(lang, id, t);

  if (!l) return (
    <Screen back page={queue.length} footer={<Button title={t('next')} onPress={goBack} />}>
      <Title size={32}>{t('review')}</Title>
      {total ? <><H>{t('reviewDone')}</H><P dim>{t('reviewScore').replace('{a}', String(total - missed.length)).replace('{b}', String(total))}</P></> : <P>{t('reviewNone')}</P>}
    </Screen>
  );
  const choose = (i: number) => {
    setPick(i);
    if (i !== 0) setFailedNow(true);
    Haptics.notificationAsync(i === 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  const next = () => {
    const again = missed.includes(id);
    // only the first try of a round moves the question to a later day
    if (!again) set({ review: { ...review, [id]: nextReview(review[id], !failedNow, dayKey()) } });
    if (failedNow && !again) setMissed([...missed, id]);
    if (!failedNow && queue.length === 1) keepFlame(); // round finished
    setQueue(failedNow ? [...queue.slice(1), id] : queue.slice(1));
    setPick(null); setFailedNow(false);
  };
  return (
    <Screen back page={queue.length} footer={<Button title={t('next')} disabled={pick !== 0} onPress={next} />}>
      <P dim small>{t('review').toUpperCase()} · {l.title}</P>
      <Segments count={total} filled={total - new Set(queue).size} height={6} silver />
      <H>{l.question}</H>
      {answerOrder(id).map((i) => <Option key={`${id}-${i}`} title={l.options[i]} on={pick === i} onPress={() => choose(i)} />)}
      {pick === null ? null : <Card><P><P bold>{t(pick === 0 ? 'right' : 'wrong')} </P>{pick === 0 ? l.why : ''}</P></Card>}
    </Screen>
  );
}
