import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { dayKey, liveStreak, MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, Flame, H, Icon, P, Screen, Segments, Silver, Title } from '../../src/ui';

export default function Today() {
  const { t, lang, name, coachName, streak, lastDay, done } = useStore();
  const now = new Date();
  const today = dayKey(now);
  const live = liveStreak(streak, lastDay, today);
  const doneToday = lastDay === today;
  const next = Array.from({ length: MISSIONS }, (_, i) => i + 1).find((m) => !done.includes(m));
  const left = MISSIONS - done.length;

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
          <View accessibilityLabel={`Streak ${live}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(20,34,72,0.85)' }}>
            <Flame /><Text style={{ color: C.soft, fontWeight: '800' }}>{live}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('tabProfile')} onPress={() => router.push('/profile')} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: C.soft, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{(name || 'E').slice(0, 1).toUpperCase()}</Text>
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
      {next ? (
        <Card style={{ padding: 18, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <P dim small style={{ flex: 1 }}>{t(`l${next}t`)} · {t('stepOf').replace('{a}', String(next)).replace('{b}', String(MISSIONS))}</P>
            <P dim small>{t('min10')}</P>
          </View>
          <H size={24}>{t(`l${next}k`)}</H>
          <Segments count={MISSIONS} filled={done.length} height={6} silver />
          <Button pill title={t('continueBtn')} onPress={() => router.push(`/lesson/${next}`)} />
          <Button variant="link" title={t('seePlan')} onPress={() => router.push('/plan')} />
        </Card>
      ) : <Card><P>{t('allDone')}</P></Card>}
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
