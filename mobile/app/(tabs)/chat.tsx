import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Face } from '../../src/face';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, C, Card, H, Icon, Input, Navy, P, Screen, Silver, Title } from '../../src/ui';

type Msg = { role: 'user' | 'assistant'; content: string };

export default function Chat() {
  const { t, coachName, session, ageBand, parentOk, aiConsent, tone, set } = useStore();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<'' | 'limit' | 'error'>('');
  useEffect(() => { setMsgs([]); setNote(''); }, [mode, session?.user.id]);

  const gate = (title: string, body: string, action?: [string, () => void]) => (
    <Screen tabs footer={action ? <Button title={action[0]} onPress={action[1]} /> : undefined}>
      <Face size={120} /><Title size={30} center>{title}</Title><P dim center>{body}</P>
    </Screen>
  );
  if (!session) return gate(coachName, t('needAccount'), [t('register'), () => router.push('/save')]);
  if (!ageBand) return gate(coachName, t('ageWhy'), [t('age'), () => router.push('/age')]);
  if (ageBand === 'under16' && !parentOk) return gate(t('parentTitle'), t('parentText'));
  if (!aiConsent) return (
    <Screen tabs footer={<><Button title={t('allow')} onPress={() => set({ aiConsent: true })} /><Button variant="ghost" title={t('deny')} onPress={() => router.navigate('/(tabs)')} /></>}>
      <Title size={32}>{t('consentTitle')}</Title>
      <Card>
        <P><P bold>{t('sentL')}: </P>{t('sentT')}</P>
        <P><P bold>{t('toL')}: </P>{t('toT')}</P>
        <P><P bold>{t('forL')}: </P>{t('forT')}</P>
      </Card>
      <P dim small>{t('noPrivate')}</P>
      <Button variant="link" title={t('readPrivacy')} onPress={() => router.push('/legal?doc=privacy')} />
    </Screen>
  );

  const send = async () => {
    if (busy || !text.trim()) return;
    const next: Msg[] = [...msgs, { role: 'user', content: text.trim() }];
    setMsgs(next); setText(''); setBusy(true); setNote('');
    const { data, error } = await supabase!.functions.invoke('coach', { body: { messages: next, tone, mode } });
    if (error) { setNote((error as any).context?.status === 429 ? 'limit' : 'error'); setMsgs(msgs); setText(next[next.length - 1].content); }
    else setMsgs([...next, { role: 'assistant', content: data.reply }]);
    setBusy(false);
  };

  return (
    <Screen tabs footer={
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
        <Input value={text} onChangeText={setText} placeholder={t(msgs.length ? 'askMore' : 'askCoach')} maxLength={800} multiline style={{ flex: 1, borderRadius: 28 }} />
        <Pressable accessibilityRole="button" accessibilityLabel={t('send')} onPress={send} disabled={busy || !text.trim()} style={{ opacity: busy || !text.trim() ? 0.45 : 1 }}>
          <Silver style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}><Icon name="send" color={C.ink} /></Silver>
        </Pressable>
      </View>
    }>
      <Navy style={{ alignSelf: 'center', borderRadius: 20, overflow: 'hidden', paddingHorizontal: 18, paddingVertical: 8 }}><P bold>{coachName}</P></Navy>
      <P dim small center>{t(mode === 'sales' ? 'salesOn' : 'aiNote')}</P>
      {msgs.length ? null : <View style={{ marginTop: 30, gap: 16 }}><Face size={110} /><H center size={22}>{t('hello').replace('{n}', coachName)}</H></View>}
      {msgs.map((m, i) => m.role === 'user'
        ? <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: C.navy, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20, borderBottomRightRadius: 4 }}><P>{m.content}</P></View>
        : <Card key={i}><P>{m.content}</P></Card>)}
      {busy ? <ActivityIndicator color={C.text} /> : null}
      {note ? <P center>{t(note)}</P> : null}
      {note === 'limit' ? <Button title={t('plans')} onPress={() => router.push('/paywall')} /> : null}
    </Screen>
  );
}
