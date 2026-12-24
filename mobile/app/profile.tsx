import { router } from 'expo-router';
import { View } from 'react-native';
import { Avatar } from '../src/avatars';
import { courseInfo } from '../src/content';
import { dayKey, liveStreak } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Card, H, P, Rows, Screen } from '../src/ui';

export default function Profile() {
  const { t, lang, name, model, session, streak, lastDay, xp, done, avatar } = useStore();
  const since = session ? new Date(session.user.created_at).toLocaleDateString(lang, { month: 'long', year: 'numeric' }) : '';
  return (
    <Screen back right={<Button variant="link" title={t('settings')} onPress={() => router.push('/settings')} />}>
      <H>{t('tabProfile')}</H>
      <Avatar id={avatar} size={96} />
      <Card>
        <P bold style={{ fontSize: 22 }}>{name || session?.user.email || 'EntrepreneurAI'}</P>
        <P dim>{[since && `${t('since')} ${since}`, model && courseInfo(lang, model).name].filter(Boolean).join(' · ')}</P>
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[[liveStreak(streak, lastDay, dayKey()), t('days')], [xp, 'XP'], [done.length, t('bons')]].map(([v, l]) => (
          <Card key={String(l)} style={{ flex: 1, padding: 12 }}><P bold style={{ fontSize: 24 }}>{v}</P><P dim small>{l}</P></Card>
        ))}
      </View>
      <Rows items={[
        { title: t('myGoal'), onPress: () => router.push('/goal') },
        { title: t('earnings'), onPress: () => router.push('/earnings') },
        { title: t('courses'), onPress: () => router.push('/courses') },
        { title: t('myBons'), onPress: () => router.push('/bons') },
        { title: t('rewardsT'), onPress: () => router.push('/rewards') },
        { title: t('tabCommunity'), onPress: () => router.push('/community') },
        { title: t('editProfile'), onPress: () => router.push('/edit') },
      ]} />
      {session ? null : <Button title={t('register')} onPress={() => router.push('/save')} />}
    </Screen>
  );
}
