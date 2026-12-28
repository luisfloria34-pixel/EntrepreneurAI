import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { useInfo } from '../src/legal';
import { isOffline } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, C, Card, Hero, Input, P, Screen, Text, Title } from '../src/ui';

type Post = { id: number; user_id: string; author: string; body: string };

export default function Community() {
  const { t, session, ageBand, parentOk } = useStore();
  const { email } = useInfo();
  const [posts, setPosts] = useState<Post[]>([]);
  const [accepted, setAccepted] = useState<boolean | null>(null); // null = not loaded yet
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(false);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [writing, setWriting] = useState(false);

  const PAGE = 50;
  const load = useCallback(async (before?: number) => {
    if (!supabase || !session) return;
    setFailed(false);
    const { data: p } = await supabase.from('profiles').select('rules_accepted_at').eq('id', session.user.id).single();
    let q = supabase.from('posts').select('id,user_id,author,body').order('id', { ascending: false }).limit(PAGE);
    if (before) q = q.lt('id', before);
    const { data } = await q;
    if (!p || !data) return setFailed(true);
    setAccepted(!!p.rules_accepted_at);
    setPosts((x) => (before ? [...x, ...data] : data));
    setMore(data.length === PAGE);
  }, [session?.user.id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!session) return <Screen back footer={<Button title={t('register')} onPress={() => router.push('/save')} />}><Hero icon="users" title={t('tabCommunity')} sub={t('needAccount')} /></Screen>;
  if (accepted === null) return failed
    ? <Screen back footer={<Button title={t('retry')} onPress={() => load()} />}><Hero icon="users" title={t('tabCommunity')} sub={t('offline')} /></Screen>
    : <Screen back><Title size={32}>{t('tabCommunity')}</Title><ActivityIndicator color={C.text} style={{ marginTop: 60 }} /></Screen>;
  if (!accepted) return (
    <Screen back footer={<Button title={t('acceptRules')} onPress={async () => { await supabase!.from('profiles').update({ rules_accepted_at: new Date().toISOString() }).eq('id', session.user.id); load(); }} />}>
      <Hero icon="users" title={t('tabCommunity')} /><Card><P>{t('rules')}</P></Card>
    </Screen>
  );

  const canPost = ageBand === '16plus' || (ageBand === 'under16' && parentOk);
  const run = async (q: PromiseLike<{ error: unknown }>, ok = '') => { const { error } = await q; setNote(error ? t((error as { message?: string }).message === 'contact_data' ? 'contactData' : isOffline(error) ? 'offline' : 'error') : ok); load(); return !error; };
  const action = (label: string, onPress: () => void) => <Text accessibilityRole="button" onPress={onPress} style={{ color: C.text, textDecorationLine: 'underline', fontSize: 14, paddingVertical: 6 }}>{label}</Text>;

  return (
    <Screen back pinned={writing} onRefresh={() => load()} footer={!canPost ? (!ageBand ? <Button title={t('age')} onPress={() => router.push('/age')} /> : undefined) : writing ? <>
      <Input autoFocus value={text} onChangeText={setText} placeholder={t('writePost')} maxLength={500} multiline />
      <Button title={t('publish')} disabled={text.trim().length < 3} onPress={async () => { if (await run(supabase!.from('posts').insert({ body: text.trim() }))) { setText(''); setWriting(false); } }} />
    </> : <Button title={t('writePost')} onPress={() => setWriting(true)} />}>
      <Title size={32}>{t('tabCommunity')}</Title>
      {note ? <P>{note}</P> : null}
      {posts.map((p) => (
        <Card key={p.id}>
          <P bold>{p.author}</P><P>{p.body}</P>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            {p.user_id === session.user.id ? action(t('delete'), () => run(supabase!.from('posts').delete().eq('id', p.id))) : <>
              {action(t('report'), () => run(supabase!.from('reports').insert({ post_id: p.id }), t('reported')))}
              {action(t('block'), () => run(supabase!.from('blocks').insert({ blocked_id: p.user_id })))}
            </>}
          </View>
        </Card>
      ))}
      {failed ? <P>{t('offline')}</P> : null}
      {more ? <Button variant="ghost" title={t('showMore')} onPress={() => load(posts[posts.length - 1].id)} /> : null}
      <Button variant="link" title={t('contact')} onPress={() => Linking.openURL(`mailto:${email}`)} />
    </Screen>
  );
}
