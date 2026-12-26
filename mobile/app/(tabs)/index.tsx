import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../src/avatars';
import { courseInfo, lesson, position } from '../../src/content';
import { GoalCard } from '../../src/goalcard';
import { dayKey, doneInCourse, dueReviews, liveStreak, MISSIONS, nextMission } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, Flame, H, Icon, IconTile, Navy, P, Pressable, Screen, Segments, Silver, Text, Title } from '../../src/ui';

export default function Today() {
  const { t, lang, name, coachName, streak, lastDay, done, model, avatar, goal, goalSeen, proofs, review, paywallSeen, known, set } = useStore();
  const course = model ?? 'L';
  const now = new Date();
  const today = dayKey(now);
  const live = liveStreak(streak, lastDay, today);
  const doneToday = lastDay === today;
  const next = nextMission(course, done);
  const nextLesson = next ? lesson(lang, next, t) : null;
  const finished = doneInCourse(course, done);
  const left = MISSIONS - finished;

  const plan = usePlan();

  const due = dueReviews(done, proofs, review, today).length;

  // once a day the goal comes first
  useFocusEffect(useCallback(() => {
    if (goal && goalSeen !== today) { set({ goalSeen: today }); router.push('/today'); return; }
    // the offer: once right after the start (before any account), then every 7 days while free
    if (plan === null && (!paywallSeen || Date.parse(today) - Date.parse(paywallSeen) >= 7 * 86400000)) {
      set({ paywallSeen: today }); router.push('/paywall?intro=1');
    }
  }, [goal, goalSeen, today, plan, paywallSeen]));

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i, 12);
    const back = lastDay ? Math.round((Date.parse(lastDay) - Date.parse(dayKey(d))) / 86400000) : -1;
    return { label: d.toLocaleDateString(lang, { weekday: 'short' }).slice(0, 2), isToday: i === 6, ok: live > 0 && back >= 0 && back < live };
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
          <Pressable accessibilityRole="button" accessibilityLabel={`Streak ${live}`} onPress={() => router.push('/rewards')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(20,34,72,0.85)' }}>
            <Flame /><Text style={{ color: C.soft, fontWeight: '800' }}>{live}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('tabProfile')} onPress={() => router.push('/profile')} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: C.soft, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
            <Avatar id={avatar} size={40} />
          </Pressable>
        </View>
      </View>
      <View>
        <Title>{t('hi')}{name ? ` ${name}` : ''}.</Title>
        <P dim>{left > 1 ? t('stepsLeft').replace('{n}', String(left)) : t('keepUp')}</P>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {week.map((d, i) => (
          <View key={i} style={{ alignItems: 'center', gap: 8 }}>
            {d.ok ? (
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
      {next && nextLesson ? (
        <Card style={{ padding: 18, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <P dim small style={{ flex: 1 }}>{nextLesson.title} · {t('stepOf').replace('{a}', String(position(course, next))).replace('{b}', String(MISSIONS))}</P>
            <P dim small>{t('min10')}</P>
          </View>
          <H size={24}>{nextLesson.task}</H>
          <Segments count={MISSIONS} filled={finished} height={6} silver />
          <Button pill title={t('continueBtn')} onPress={() => router.push(`/lesson/${next}`)} />
          <Button variant="link" title={t('seePlan')} onPress={() => router.push('/plan')} />
        </Card>
      ) : <Card><P>{t('allDone')}</P></Card>}
      {plan === null ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/paywall')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
          <Silver style={{ borderRadius: 22, padding: 1.5 }}>
            <View style={{ borderRadius: 21, backgroundColor: '#0A1430', overflow: 'hidden' }}>
              <Navy style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
                <IconTile name="crown" silver />
                <View style={{ flex: 1 }}><P bold>{t('pwHome')}</P><P small style={{ color: C.soft }}>{t('pwHomeSub')}</P></View>
                <Icon name="next" size={20} color={C.soft} />
              </Navy>
            </View>
          </Silver>
        </Pressable>
      ) : null}
      {!known && done.length ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/save')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderColor: C.soft }}>
            <IconTile name="shield" /><View style={{ flex: 1 }}><P bold>{t('saveStreak')}</P><P dim small>{t('guestNote')}</P></View><Icon name="next" size={18} color={C.sub} />
          </Card>
        </Pressable>
      ) : null}
      {due ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/review')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderColor: C.warn }}>
            <IconTile name="repeat" /><View style={{ flex: 1 }}><P bold>{t('review')}</P><P dim small>{t('reviewN').replace('{n}', String(due))}</P></View><Icon name="next" size={18} color={C.sub} />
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
            {doneToday ? <P>{t('safeToday')}</P> : (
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
