// The shared flame: connected by a code, no search, no messages. Friends see the first name and the flame.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Share, View } from 'react-native';
import { dayKey } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, C, Card, Flame, Hero, Input, P, Pressable, Screen, Text, Title } from '../src/ui';

type Friend = { id: string; name: string; flame: number; active: string | null; together: number };
const SITE = 'https://app.entrepreneurai.workers.dev';

export default function Friends() {
  const { t, session, ageBand, parentOk, name, lastDay } = useStore();
  const [list, setList] = useState<Friend[] | null>(null);
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const may = ageBand === '16plus' || (ageBand === 'under16' && parentOk);
  const today = dayKey();

  const load = useCallback(async () => {
    if (!supabase || !session || !may) return;
    const [f, c] = await Promise.all([supabase.rpc('my_friends'), supabase.rpc('friend_code')]);
    if (f.error || c.error) return setMsg('offline');
    setList(f.data as Friend[]); setCode(c.data as string); setMsg((m) => (m === 'offline' ? '' : m));
  }, [session?.user.id, may]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!session) return <Screen back footer={<Button title={t('register')} onPress={() => router.push('/save')} />}><Hero icon="users" title={t('frT')} sub={t('needAccount')} /></Screen>;
  if (!may) return <Screen back footer={ageBand ? undefined : <Button title={t('age')} onPress={() => router.push('/age')} />}><Hero icon="users" title={t('frT')} sub={t('frAge')} /></Screen>;

  const add = async () => {
    setBusy(true);
    const { data, error } = await supabase!.rpc('add_friend', { p_code: typed });
    setBusy(false);
    const r = error ? 'offline' : data === 'ok' ? 'frOk' : data === 'self' ? 'frSelf' : data === 'full' ? 'frFull' : data === 'slow' ? 'frSlow' : 'frUnknown';
    setMsg(r);
    if (r === 'frOk') { setTyped(''); load(); }
  };
  const remove = (f: Friend) => Alert.alert(t('frRemove'), t('frRemoveSub').replace('{n}', f.name), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('delete'), style: 'destructive', onPress: async () => { const { error } = await supabase!.rpc('remove_friend', { p_id: f.id }); setMsg(error ? 'offline' : ''); load(); } },
  ]);

  return (
    <Screen back onRefresh={load}>
      <Title>{t('frT')}</Title>
      <P dim>{t('frSub')}</P>
      {list?.map((f) => {
        const both = f.active === today && lastDay === today;
        return (
          <Card key={f.id} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Flame size={34} color={f.together ? C.warn : C.sub} />
              <View style={{ flex: 1 }}><P bold>{f.name}</P><P dim small>{t(f.together === 1 ? 'frDay' : 'frDays').replace('{n}', String(f.together))}</P></View>
              <Text style={{ color: C.soft, fontWeight: '800' }}>{t('frOwn').replace('{n}', String(f.flame))}</Text>
            </View>
            <P small bold style={{ color: both ? C.soft : C.warn }}>{t(both ? 'frBoth' : f.active === today ? 'frYou' : lastDay === today ? 'frThem' : 'frNone').replace('{n}', f.name)}</P>
            <Pressable accessibilityRole="button" onPress={() => remove(f)} style={{ minHeight: 44, justifyContent: 'center' }}><P dim small style={{ textDecorationLine: 'underline' }}>{t('frRemove')}</P></Pressable>
          </Card>
        );
      })}
      {list ? null : msg ? <Button variant="ghost" title={t('retry')} onPress={load} /> : <ActivityIndicator color={C.text} />}
      {code ? (
        <Card style={{ gap: 12 }}>
          <P dim small>{t('frMine')}</P>
          <Text selectable accessibilityLabel={code.split('').join(' ')} style={{ color: C.text, fontSize: 30, fontWeight: '800', letterSpacing: 4, textAlign: 'center' }}>{code}</Text>
          <Button title={t('frShare')} onPress={() => { Share.share({ message: t('frMsg').replace('{c}', code).replace('{u}', SITE) }).catch(() => {}); }} />
          <P dim small>{t('frSee').replace('{n}', name || '–')}</P>
        </Card>
      ) : null}
      {code ? (
        <Card style={{ gap: 12 }}>
          <P bold>{t('frEnter')}</P>
          <Input value={typed} onChangeText={(v: string) => { setTyped(v); setMsg(''); }} placeholder="ABCD2345" autoCapitalize="characters" autoCorrect={false} maxLength={12} />
          <Button variant="ghost" title={t('frAdd')} disabled={busy || typed.trim().length < 8} onPress={add} />
        </Card>
      ) : null}
      {msg ? <P center>{t(msg)}</P> : null}
    </Screen>
  );
}
