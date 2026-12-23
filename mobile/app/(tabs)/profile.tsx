import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Share, View } from 'react-native';
import { LANGS, useStore, type Lang } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, H, Input, Option, P, Screen } from '../../src/ui';

const NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' };

export default function Profile() {
  const { t, lang, set, session, aiConsent, reset, xp, coachName } = useStore();
  const [name, setName] = useState('');
  const [coach, setCoach] = useState(coachName);
  useEffect(() => setCoach(coachName), [coachName]);
  useEffect(() => {
    if (session) supabase!.from('profiles').select('display_name').eq('id', session.user.id).single().then(({ data }) => setName(data?.display_name ?? ''));
  }, [session?.user.id]);
  const saveNames = async () => {
    set({ coachName: coach.trim() });
    const r = session ? await supabase!.from('profiles').update({ display_name: name.trim() }).eq('id', session.user.id) : null;
    setMsg(t(r?.error ? 'error' : 'saved'));
  };
  const exportData = async () => {
    const tables = ['profiles', 'completions', 'subscriptions', 'coach_usage', 'posts', 'blocks'] as const;
    const out: Record<string, unknown> = { email: session!.user.email };
    for (const table of tables) {
      const q = supabase!.from(table).select('*');
      const { data, error } = await (table === 'posts' ? q.eq('user_id', session!.user.id) : q);
      if (error) return setMsg(t('error'));
      out[table] = data;
    }
    await Share.share({ message: JSON.stringify(out, null, 2) });
  };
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
      <P dim>{t('coachName')}</P>
      <Input value={coach} onChangeText={setCoach} maxLength={20} />
      {session ? <><P dim>{t('displayName')}</P><Input value={name} onChangeText={setName} maxLength={30} /></> : null}
      <Button ghost title={t('save')} disabled={!coach.trim() || (!!session && !name.trim())} onPress={saveNames} />
      {msg ? <P>{msg}</P> : null}
      <P dim>{t('language')}</P>
      <View style={{ gap: 8 }}>{(Object.keys(LANGS) as Lang[]).map((l) => <Option key={l} title={NAMES[l]} on={l === lang} onPress={() => set({ lang: l })} />)}</View>
      {aiConsent ? <Button ghost title={t('revokeAi')} onPress={() => set({ aiConsent: false })} /> : null}
      <Button ghost title={t('privacy')} onPress={() => router.push('/legal?doc=privacy')} />
      <Button ghost title={t('terms')} onPress={() => router.push('/legal?doc=terms')} />
      <Button ghost title={t('imprint')} onPress={() => router.push('/legal?doc=imprint')} />
      {session ? <>
        <Button ghost title={t('export')} onPress={exportData} />
        <Button ghost title={t('signout')} onPress={async () => { await reset(); router.replace('/'); }} />
        <Button ghost title={t('deleteAccount')} onPress={remove} />
      </> : <Button ghost title={t('signin')} onPress={() => router.push('/save?mode=signin')} />}
    </Screen>
  );
}
