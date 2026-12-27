import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useState } from 'react';
import Constants from 'expo-constants';
import { Alert, Linking, Platform, Share, View } from 'react-native';
import { useInfo } from '../src/legal';
import { LOOK_NAMES } from '../src/look';
import { BETA } from '../src/lib/plan';
import { LANGS, useStore, type Lang } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, Option, P, Rows, Screen, Title } from '../src/ui';

const NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' };

export default function Settings() {
  const { t, lang, set, session, aiConsent, reset, coachName, goal, remindHour, look } = useStore();
  const { email } = useInfo();
  const version = `EntrepreneurAI ${Constants.expoConfig?.version ?? ''}${BETA ? ' Beta' : ''}`;
  const feedback = () => {
    const body = `\n\n---\n${version}\n${Platform.OS} ${Platform.Version}\n${lang}`;
    Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(`Feedback ${version}`)}&body=${encodeURIComponent(body)}`).catch(() => setMsg(email));
  };
  const [msg, setMsg] = useState('');
  const [langs, setLangs] = useState(false);

  const exportData = async () => {
    const tables = ['profiles', 'completions', 'subscriptions', 'coach_usage', 'posts', 'blocks', 'earnings'] as const;
    const out: Record<string, unknown> = { email: session!.user.email };
    for (const table of tables) {
      const q = supabase!.from(table).select('*');
      const { data, error } = await (table === 'posts' ? q.eq('user_id', session!.user.id) : q);
      if (error) return setMsg(t('error'));
      out[table] = data;
    }
    await Share.share({ message: JSON.stringify(out, null, 2) });
  };
  const signOut = () => Alert.alert(t('signout'), '', [
    { text: t('cancel'), style: 'cancel' },
    { text: t('signout'), onPress: async () => { await reset(); router.dismissTo('/'); } },
  ]);
  // Apple wants the sign-in ended together with the account; that needs a fresh one-time code. Without it the account is deleted all the same.
  const appleCode = async () => {
    if (Platform.OS !== 'ios' || !session?.user.app_metadata.providers?.includes('apple')) return null;
    return AppleAuthentication.signInAsync().then((c) => c.authorizationCode, () => null);
  };
  const remove = () => Alert.alert(t('deleteAccount'), t('deleteWarn'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('delete'), style: 'destructive', onPress: async () => {
      const { error } = await supabase!.functions.invoke('delete-account', { body: { appleCode: await appleCode() } });
      if (error) return setMsg(t('error'));
      await reset(); router.dismissTo('/');
    } },
  ]);
  const restart = () => Alert.alert(t('restart'), t('restartWarn'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('restart'), style: 'destructive', onPress: async () => { await reset(true); router.dismissTo('/'); } },
  ]);
  const legal = (doc: string) => ({ icon: (doc === 'privacy' ? 'shield' : 'doc') as 'shield' | 'doc', title: t(doc), onPress: () => router.push(`/legal?doc=${doc}`) });

  return (
    <Screen back>
      <Title size={32}>{t('settings')}</Title>
      <P dim small>{t('account')}</P>
      <Rows items={[
        { icon: 'user' as const, title: t('editProfile'), onPress: () => router.push('/edit') },
        { icon: 'crown' as const, title: t('subscription'), onPress: () => router.push('/paywall') },
        ...(session ? [{ icon: 'doc' as const, title: t('export'), onPress: exportData }] : [{ icon: 'user' as const, title: t('signin'), onPress: () => router.push('/save?mode=signin') }]),
      ]} />
      <P dim small>{t('appSec')}</P>
      <Rows items={[
        { icon: 'chat' as const, title: t('coachName'), value: coachName, onPress: () => router.push('/edit') },
        { icon: 'target' as const, title: t('myGoal'), value: goal?.text.slice(0, 18) ?? '', onPress: () => router.push('/goal') },
        { icon: 'bell' as const, title: t('remindDaily'), value: remindHour === null ? t('remindOff') : `${remindHour}:00`, onPress: () => router.push('/reminders') },
        { icon: 'bulb' as const, title: t('lookT'), value: LOOK_NAMES[look], onPress: () => router.push('/look') },
        { icon: 'globe' as const, title: t('language'), value: NAMES[lang], onPress: () => setLangs(!langs) },
        ...(aiConsent ? [{ icon: 'shield' as const, title: t('revokeAi'), onPress: () => set({ aiConsent: false }) }] : []),
      ]} />
      {langs ? <View style={{ gap: 8 }}>{(Object.keys(LANGS) as Lang[]).map((l) => <Option key={l} title={NAMES[l]} on={l === lang} onPress={() => { set({ lang: l }); setLangs(false); }} />)}</View> : null}
      <P dim small>{t('helpSec')}</P>
      <Rows items={[{ icon: 'chat' as const, title: t('feedback'), onPress: feedback }, legal('privacy'), legal('terms'), legal('imprint')]} />
      <Rows items={session ? [{ icon: 'exit' as const, title: t('signout'), onPress: signOut, danger: true }, { icon: 'trash' as const, title: t('deleteAccount'), onPress: remove, danger: true }] : [{ icon: 'repeat' as const, title: t('restart'), onPress: restart, danger: true }]} />
      {msg ? <P>{msg}</P> : null}
      <P dim small center>{[session?.user.email, version].filter(Boolean).join('\n')}</P>
    </Screen>
  );
}
