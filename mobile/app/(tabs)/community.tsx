import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, View } from 'react-native';
import { OPERATOR } from '../../src/legal';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, Card, H, Input, P, Screen } from '../../src/ui';

type Post = { id: number; user_id: string; author: string; body: string };

export default function Community() {
  const { t, session, ageBand, parentOk } = useStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    if (!supabase || !session) return;
    const { data: p } = await supabase.from('profiles').select('rules_accepted_at').eq('id', session.user.id).single();
    setAccepted(!!p?.rules_accepted_at);
    const { data } = await supabase.from('posts').select('id,user_id,author,body').order('id', { ascending: false }).limit(50);
    setPosts(data ?? []);
  }, [session?.user.id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!session) return <Screen><H>{t('tabCommunity')}</H><P>{t('needAccount')}</P><Button title={t('register')} onPress={() => router.push('/save')} /></Screen>;
  if (!accepted) return (
    <Screen footer={<Button title={t('acceptRules')} onPress={async () => { await supabase!.from('profiles').update({ rules_accepted_at: new Date().toISOString() }).eq('id', session.user.id); load(); }} />}>
      <H>{t('tabCommunity')}</H><P>{t('rules')}</P>
    </Screen>
  );

  const canPost = ageBand === '16plus' || (ageBand === 'under16' && parentOk);
  const run = async (q: PromiseLike<{ error: unknown }>, ok = '') => { const { error } = await q; setNote(error ? t((error as { message?: string }).message === 'contact_data' ? 'contactData' : 'error') : ok); load(); return !error; };

  return (
    <Screen footer={canPost ? <>
      <Input value={text} onChangeText={setText} placeholder={t('writePost')} maxLength={500} multiline />
      <Button title={t('publish')} disabled={text.trim().length < 3} onPress={async () => { if (await run(supabase!.from('posts').insert({ body: text.trim() }))) setText(''); }} />
    </> : !ageBand ? <Button title={t('age')} onPress={() => router.push('/age')} /> : undefined}>
      <H>{t('tabCommunity')}</H>
      {note ? <P>{note}</P> : null}
      {posts.map((p) => (
        <Card key={p.id}>
          <P dim>{p.author}</P><P>{p.body}</P>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {p.user_id === session.user.id ? <Button ghost title={t('delete')} onPress={() => run(supabase!.from('posts').delete().eq('id', p.id))} /> : <>
              <Button ghost title={t('report')} onPress={() => run(supabase!.from('reports').insert({ post_id: p.id }), t('reported'))} />
              <Button ghost title={t('block')} onPress={() => run(supabase!.from('blocks').insert({ blocked_id: p.user_id }))} />
            </>}
          </View>
        </Card>
      ))}
      <Button ghost title={t('contact')} onPress={() => Linking.openURL(`mailto:${OPERATOR.email}`)} />
    </Screen>
  );
}
