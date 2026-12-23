import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { LANGS, useStore, type Lang } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, H, Option, P, Screen } from '../../src/ui';

const NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' };

export default function Profile() {
  const { t, lang, set, session, aiConsent, reset, xp } = useStore();
  const [msg, setMsg] = useState('');
  const remove = () => Alert.alert(t('deleteAccount'), t('deleteWarn'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('delete'), style: 'destructive', onPress: async () => {
      const { error } = await supabase!.functions.invoke('delete-account');
      if (error) return setMsg(t('error'));
      await reset(); router.replace('/');
    } },
  ]);
  return (
    <Screen>
      <H>{t('tabProfile')}</H>
      <P dim>{session?.user.email ?? ''} · {xp} XP</P>
      <Button title={t('plans')} onPress={() => router.push('/paywall')} />
      <P dim>{t('language')}</P>
      <View style={{ gap: 8 }}>{(Object.keys(LANGS) as Lang[]).map((l) => <Option key={l} title={NAMES[l]} on={l === lang} onPress={() => set({ lang: l })} />)}</View>
      {aiConsent ? <Button ghost title={t('revokeAi')} onPress={() => set({ aiConsent: false })} /> : null}
      <Button ghost title={t('privacy')} onPress={() => router.push('/legal?doc=privacy')} />
      <Button ghost title={t('terms')} onPress={() => router.push('/legal?doc=terms')} />
      <Button ghost title={t('imprint')} onPress={() => router.push('/legal?doc=imprint')} />
      {session ? <>
        <Button ghost title={t('signout')} onPress={async () => { await reset(); router.replace('/'); }} />
        <Button ghost title={t('deleteAccount')} onPress={remove} />
      </> : <Button ghost title={t('signin')} onPress={() => router.push('/save?mode=signin')} />}
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
}
