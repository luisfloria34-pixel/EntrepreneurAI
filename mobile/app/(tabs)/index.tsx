import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../src/avatars';
import { courseInfo, lesson } from '../../src/content';
import { cases, FREE_CASES } from '../../src/content/cases';
import { CoachBubble } from '../../src/coach';
import { GoalCard } from '../../src/goalcard';
import { coachLine, dayKey, flameDay, gate, lastChance, liveStreak, mayOpen, nextStep, openTask, STEPS, stepsDone } from '../../src/lib/logic';
import { DeadlineCard, OpensCard } from '../../src/deadline';
import { FlameCard, useFlame } from '../../src/flamecard';
import { usePlan, useTrial } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, Flame, H, Icon, IconTile, Navy, P, Pressable, Screen, Segments, Silver, Text, Title } from '../../src/ui';
import { tone } from '../../src/look';

export default function Today() {
  const { t, lang, name, coachName, streak, lastDay, shields, frozen, duo, done, model, avatar, goal, goalSeen, exams, paywallSeen, trialEnd, trialSeen, dealSeen, cases: solved, proofs, due, known, set } = useStore();
  const course = model ?? 'L';
  const now = new Date();
  const today = dayKey(now);
  const live = liveStreak(streak, lastDay, today, shields);
  const doneToday = lastDay === today;
  const proof = Object.values(proofs).includes(today); // the flame can also live from a training
  const next = nextStep(course, done, exams);
  const x = { course, done, exams, proofs, due };
  const task = openTask(x); // watched, proof still missing
  const film = task ? lesson(lang, task.id, t) : next?.kind === 'film' ? lesson(lang, next.id, t) : null;
  const wait = !task && next?.kind === 'film' && gate(next.id, x, today) === 'tomorrow';
  const finished = stepsDone(course, done, exams);

  const says = coachLine({ step: next, done: done.length, streak, lastDay, hasGoal: !!goal, proof, task: !!task, shields }, now);

  const plan = usePlan();
  const trial = useTrial();
  const flame = useFlame();
  const free = Array.from({ length: plan === null ? FREE_CASES : cases(lang).length }, (_, i) => i).find((i) => !solved[i]) ?? -1; // next business case that is open
  const deal = plan !== 'pro' && plan !== undefined ? flame.off : 0;

  // once a day the goal comes first
  useFocusEffect(useCallback(() => {
    if (goal && goalSeen !== today) { set({ goalSeen: today }); router.push('/today'); return; }
    // a discount was just earned: say so once
    if (deal > dealSeen) { set({ dealSeen: deal, paywallSeen: today }); router.push('/paywall?intro=1'); return; }
    if (!flame.live && dealSeen) set({ dealSeen: 0 });
    // the offer: once right after the start (before any account), when the 3 days of Plus are over, then every 3 days while free
    if (typeof trial === 'number' && !trialSeen) { set({ trialSeen: true }); router.push('/unlocked?plan=plus&trial=1'); return; }
    const over = trial === 'over' && !!paywallSeen && paywallSeen < dayKey(new Date(trialEnd!));
    // never before the first own success: first the app has to be worth it
    if (plan === null && done.length && (!paywallSeen || over || Date.parse(today) - Date.parse(paywallSeen) >= 3 * 86400000)) {
      set({ paywallSeen: today }); router.push('/paywall?intro=1');
    }
  }, [goal, goalSeen, today, plan, paywallSeen, trial, trialSeen, deal, dealSeen, flame.live, done.length]));

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i, 12);
    return { label: d.toLocaleDateString(lang, { weekday: 'short' }).slice(0, 2), isToday: i === 6, is: live > 0 ? flameDay({ streak, lastDay, shields, frozen }, dayKey(d)) : null };
  });

  return (
    <Screen tabs gap={14}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <P dim small style={{ flexShrink: 1 }}>{now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })}</P>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          {plan ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('pwActive').replace('{n}', plan)} onPress={() => router.push('/paywall')}>
              <Silver style={{ borderRadius: 14, paddingHorizontal: 11, paddingVertical: 6 }}><Text style={{ color: C.ink, fontSize: 13, fontWeight: '800' }}>{plan === 'pro' ? 'PRO' : 'PLUS'}</Text></Silver>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" accessibilityLabel={`Streak ${live}`} onPress={() => router.push('/rewards')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: tone('rgba(20,34,72,0.85)') }}>
            <Flame /><Text style={{ color: C.soft, fontWeight: '800' }}>{live}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('tabProfile')} onPress={() => router.push('/profile')} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: C.soft, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
            <Avatar id={avatar} size={40} />
          </Pressable>
        </View>
      </View>
      <Title>{t('hi')}{name ? ` ${name}` : ''}.</Title>
      <CoachBubble mood={says.mood} onPress={() => router.push('/chat')} text={t(says.key).replace('{v}', film?.title ?? t('exam')).replace('{n}', String(live)).replace('{g}', goal?.text ?? '').replace('{c}', coachName)} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {week.map((d, i) => (
          <View key={i} style={{ alignItems: 'center', gap: 8 }}>
            {d.is === 'saved' ? (
              <View accessibilityLabel={t('shUsed')} style={{ width: 38, height: 38, borderRadius: 19, marginBottom: 3, borderWidth: 2, borderColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon name="shield" size={18} color={C.soft} /></View>
            ) : d.is ? (
              <View style={{ backgroundColor: '#7D8595', borderRadius: 19, paddingBottom: 3 }}>
                <Silver style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink, fontWeight: '800' }}>✓</Text></Silver>
              </View>
            ) : (
              <View style={{ width: 38, height: 38, borderRadius: 19, marginBottom: 3, borderWidth: 2, borderColor: d.isToday ? C.warn : C.idle, alignItems: 'center', justifyContent: 'center' }}>
                {d.isToday ? <Flame /> : null}
              </View>
            )}
            <P dim small>{d.label}</P>
          </View>
        ))}
      </View>
      {next ? (
        <Card style={{ padding: 18, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <P dim small style={{ flex: 1 }}>{t(`lv${next.ch}`)} · {t('stepOf').replace('{a}', String(finished + 1)).replace('{b}', String(STEPS))}</P>
            {mayOpen(plan, next.ch, true) ? null : <Icon name="lock" size={16} color={C.sub} />}
          </View>
          {task ? <P small bold style={{ color: C.warn }}>{t('dueTask')}</P> : null}
          <H size={24}>{film?.title ?? t('exam')}</H>
          <P dim>{film?.task ?? t('examRules')}</P>
          <Segments count={STEPS} filled={finished} height={6} silver />
          {task ? <DeadlineCard due={task} /> : wait ? <OpensCard /> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name={proof ? 'check' : 'camera'} size={18} color={proof ? C.soft : C.warn} /><P small bold style={{ color: proof ? C.soft : C.warn, flex: 1 }}>{t(proof ? 'proofSent' : 'proofOpen')}</P></View>}
          {wait ? <Button variant="ghost" title={t('cards')} onPress={() => router.push('/cards')} /> : task ? <Button pill title={t('sendPhoto')} onPress={() => router.push(`/lesson/${task.id}?step=task`)} /> : <Button pill title={t(next.kind === 'exam' ? 'toExam' : 'continueBtn')} onPress={() => router.push(!mayOpen(plan, next.ch, true) ? '/paywall' : next.kind === 'exam' ? `/exam/${next.ch}` : `/lesson/${next.id}`)} />}
          <Button variant="link" title={t(next.kind === 'film' && next.ch === 1 ? 'skipBtn' : 'seePlan')} onPress={() => router.push(next.kind === 'film' && next.ch === 1 ? '/exam/1' : '/paths')} />
        </Card>
      ) : <Card><P>{t('allDone')}</P></Card>}
      {doneToday ? null : <Button variant="ghost" title={t(live ? 'flTrain' : 'flLight')} onPress={() => router.push(free < 0 ? '/training' : `/case/${free}`)} />}
      {plan === null || typeof trial === 'number' ? <FlameCard href={deal ? '/paywall' : '/rewards'} /> : null}
      {plan === null || typeof trial === 'number' || deal ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/paywall')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
          <Silver style={{ borderRadius: 22, padding: 1.5 }}>
            <View style={{ borderRadius: 21, backgroundColor: tone('#0A1430'), overflow: 'hidden' }}>
              <Navy style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
                <IconTile name={deal ? 'gift' : 'crown'} silver />
                <View style={{ flex: 1 }}><P bold>{deal ? t('flWon').replace('{p}', String(deal)) : typeof trial === 'number' ? t(trial > 1 ? 'trialLeft' : 'trialLast').replace('{n}', String(trial)) : t('pwHome')}</P><P small style={{ color: C.soft }}>{deal ? t('flSub') : typeof trial === 'number' ? t('trialKeep') : t('pwHomeSub')}</P></View>
                <Icon name="next" size={20} color={C.soft} />
              </Navy>
            </View>
          </Silver>
        </Pressable>
      ) : null}
      {duo && done.length ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/friends')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
            <IconTile name="users" /><View style={{ flex: 1 }}><P bold>{t('frT')}</P><P dim small>{t('frHome')}</P></View><Icon name="next" size={18} color={C.sub} />
          </Card>
        </Pressable>
      ) : null}
      {!known && done.length ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/save')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderColor: C.soft }}>
            <IconTile name="shield" /><View style={{ flex: 1 }}><P bold>{t('saveStreak')}</P><P dim small>{t('guestNote')}</P></View><Icon name="next" size={18} color={C.sub} />
          </Card>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => router.push('/videos')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
          <IconTile name="play" /><View style={{ flex: 1 }}><P bold>{t('videosT')}</P><P dim small>{t('videosSub')}</P></View><Icon name="next" size={18} color={C.sub} />
        </Card>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/courses')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
          <IconTile name="swap" /><View style={{ flex: 1 }}><P bold>{courseInfo(lang, course).name}</P><P dim small>{t('switch')}</P></View><Icon name="next" size={18} color={C.sub} />
        </Card>
      </Pressable>
      <GoalCard />
      <Pressable accessibilityRole="button" onPress={() => router.push('/chat')} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 15, borderRadius: 28, borderWidth: 2, borderColor: C.navy }}>
        <P dim>{t('askName').replace('{n}', coachName)}</P><Icon name="chat" size={20} color={C.soft} />
      </Pressable>
      {live > 0 ? (
        <>
          <H size={20}>{t('now')}</H>
          <Card>
            {doneToday ? <P>{t('safeToday')}</P> : !lastChance(lastDay, today, shields) ? <P>{t('cl_shield')}</P> : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                  <H size={34}>{t('hours').replace('{n}', String(Math.max(1, 24 - now.getHours())))}</H><P>{t('untilEnd')}</P>
                </View>
                <P dim small>{t('oneEnough')}</P>
              </>
            )}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
