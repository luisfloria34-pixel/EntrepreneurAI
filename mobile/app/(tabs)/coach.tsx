import { router } from 'expo-router';
import { useState } from 'react';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, Card, H, Input, P, Screen } from '../../src/ui';

type Msg = { role: 'user' | 'assistant'; content: string };

export default function Coach() {
  const { t, coachName, session, ageBand, parentOk, aiConsent, set } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<'' | 'limit' | 'error'>('');

  if (!session) return <Screen><H>{coachName}</H><P>{t('needAccount')}</P><Button title={t('register')} onPress={() => router.push('/save')} /></Screen>;
  if (!ageBand) return <Screen><H>{coachName}</H><Button title={t('age')} onPress={() => router.push('/age')} /></Screen>;
  if (ageBand === 'under16' && !parentOk) return <Screen><H>{t('parentTitle')}</H><P>{t('parentText')}</P></Screen>;
  if (!aiConsent) return (
    <Screen footer={<><Button title={t('allow')} onPress={() => set({ aiConsent: true })} /><Button ghost title={t('deny')} onPress={() => router.navigate('/(tabs)')} /></>}>
      <H>{t('consentTitle')}</H><P>{t('consentText')}</P>
      <Button ghost title={t('privacy')} onPress={() => router.push('/legal?doc=privacy')} />
    </Screen>
  );

  const send = async () => {
    const next: Msg[] = [...msgs, { role: 'user', content: text.trim() }];
    setMsgs(next); setText(''); setBusy(true); setNote('');
    const { data, error } = await supabase!.functions.invoke('coach', { body: { messages: next } });
    if (error) setNote((error as any).context?.status === 429 ? 'limit' : 'error');
    else setMsgs([...next, { role: 'assistant', content: data.reply }]);
    setBusy(false);
  };

  return (
    <Screen footer={<>
      <Input value={text} onChangeText={setText} placeholder={t('askCoach')} maxLength={800} multiline />
      <Button title={busy ? '…' : t('send')} disabled={busy || !text.trim()} onPress={send} />
    </>}>
      <H>{coachName}</H>
      <P dim>{t('aiNote')}</P>
      {msgs.map((m, i) => <Card key={i}><P dim={m.role === 'user'}>{m.content}</P></Card>)}
      {note ? <P>{t(note)}</P> : null}
      {note === 'limit' ? <Button title={t('plans')} onPress={() => router.push('/paywall')} /> : null}
    </Screen>
  );
}
