// Streak and XP unlock discount codes for Plus.
import { router } from 'expo-router';
import { useState } from 'react';
import { Share, View } from 'react-native';
import { dayKey, liveStreak, REWARDS } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, C, Card, Flame, H, P, Screen, Text, Title } from '../src/ui';

export default function Rewards() {
  const { t, session, streak, lastDay, xp } = useStore();
  const live = liveStreak(streak, lastDay, dayKey());
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<Record<string, string>>({});

  const claim = async (id: string) => {
    const { data, error } = await supabase!.rpc('claim_reward', { p_reward: id });
    if (data) setCodes((c) => ({ ...c, [id]: data as string }));
    setMsg((m) => ({ ...m, [id]: error ? t('error') : data ? '' : t('codeSoon') }));
  };

  return (
    <Screen back gap={12} footer={session ? null : <Button title={t('register')} onPress={() => router.push('/save')} />}>
      <Title>{t('rewardsT')}</Title>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Flame /><H size={22}>{live} {t('days')} · {xp} XP</H></View>
      {REWARDS.map((r) => {
        const have = r.kind === 'xp' ? xp : live;
        const open = have >= r.need;
        return (
          <Card key={r.id}>
            <H size={24}>-{r.off} % Plus</H>
            <P dim>{t(r.kind === 'xp' ? 'needXp' : 'needStreak').replace('{n}', String(r.need))}</P>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: C.navy, marginVertical: 10, overflow: 'hidden' }}>
              <View style={{ height: 8, width: `${Math.min(100, Math.round((have / r.need) * 100))}%`, backgroundColor: C.soft }} />
            </View>
            {codes[r.id] ? <Text selectable style={{ color: C.text, fontSize: 24, fontWeight: '800', letterSpacing: 2 }} onPress={() => Share.share({ message: codes[r.id] })}>{codes[r.id]}</Text>
              : open && session ? <Button title={t('claim')} onPress={() => claim(r.id)} />
              : <P dim small>{Math.min(have, r.need)} / {r.need}{open ? ' ✓' : ''}</P>}
            {msg[r.id] ? <P small>{msg[r.id]}</P> : null}
          </Card>
        );
      })}
      <P dim small>{t('rewardNote')}</P>
    </Screen>
  );
}
