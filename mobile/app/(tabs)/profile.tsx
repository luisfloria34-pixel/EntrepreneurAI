import { router } from 'expo-router';
import { View } from 'react-native';
import { Avatar } from '../../src/avatars';
import { courseInfo } from '../../src/content';
import { dayKey, liveStreak } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, Icon, P, Pressable, Rows, Screen, Title } from '../../src/ui';

export default function Profile() {
  const { t, lang, name, model, session, streak, lastDay, shields, duo, xp, exams, avatar, known, refresh } = useStore();
  const since = session ? new Date(session.user.created_at).toLocaleDateString(lang, { month: 'long', year: 'numeric' }) : '';
  return (
    <Screen tabs="profile" gap={14} onRefresh={known ? refresh : undefined}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title>{t('tabProfile')}</Title>
        <Pressable accessibilityRole="button" accessibilityLabel={t('settings')} onPress={() => router.push('/settings')} hitSlop={6} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}><Icon name="gear" color="#FFFFFF" /></Pressable>
      </View>
      <Avatar id={avatar} size={96} />
      <Card>
        <P bold style={{ fontSize: 22 }}>{name || session?.user.email || 'EntrepreneurAI'}</P>
        <P dim>{[since && `${t('since')} ${since}`, model && courseInfo(lang, model).name].filter(Boolean).join(' · ')}</P>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[[liveStreak(streak, lastDay, dayKey(), shields), t('days')], [xp, 'XP'], [Object.keys(exams).length, t('certs')]].map(([v, l]) => (
          <Card key={String(l)} style={{ flex: 1, padding: 12 }}><P bold style={{ fontSize: 24 }}>{v}</P><P dim small>{l}</P></Card>
        ))}
      </View>
      <Rows items={[
        { icon: 'target', title: t('myGoal'), onPress: () => router.push('/goal') },
        { icon: 'coins', title: t('earnings'), onPress: () => router.push('/earnings') },
        { icon: 'swap', title: t('courses'), onPress: () => router.push('/courses') },
        { icon: 'crown', title: t('certs'), onPress: () => router.push('/certificates') },
        { icon: 'gift', title: t('rewardsT'), onPress: () => router.push('/rewards') },
        ...(duo ? [{ icon: 'users' as const, title: t('frT'), onPress: () => router.push('/friends') }] : []),
        { icon: 'chat', title: t('tabCommunity'), onPress: () => router.push('/community') },
        { icon: 'user', title: t('editProfile'), onPress: () => router.push('/edit') },
        { icon: 'bulb', title: t('pwInside'), onPress: () => router.push('/tour') },
      ]} />
      {session ? null : <Button title={t('register')} onPress={() => router.push('/save')} />}
    </Screen>
  );
}
