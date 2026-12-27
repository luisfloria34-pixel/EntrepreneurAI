import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, View } from 'react-native';
import { Avatar } from '../../src/avatars';
import { Chips } from '../../src/chips';
import { courseInfo, lesson } from '../../src/content';
import { isOffline, nextMission } from '../../src/lib/logic';
import { flush } from '../../src/lib/queue';
import { Mascot } from '../../src/mascot';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, C, Card, H, Icon, Input, Navy, P, Pressable, Screen, Silver, Title } from '../../src/ui';

type Msg = { role: 'user' | 'assistant'; content: string; local?: boolean };

export default function Chat() {
  const { t, lang, model, done, coachName, coachAvatar, session, ageBand, parentOk, aiConsent, tone, set } = useStore();
  const [askAi, setAskAi] = useState(true);
  const { mode, ask } = useLocalSearchParams<{ mode?: string; ask?: string }>();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<'' | 'limit' | 'error' | 'offline'>('');
  useEffect(() => { setMsgs([]); setNote(''); }, [mode, session?.user.id]);

  useEffect(() => { if (ask) setText(ask); }, [ask]); // a prepared question: the user reads it before sending
  // free text needs account, age and consent; the quick help below works without them
  const blocked: [string, string, [string, () => void]?] | null =
    !session ? [coachName, t('aiLogin'), [t('register'), () => router.push('/save')]]
    : !ageBand ? [coachName, t('ageWhy'), [t('age'), () => router.push('/age')]]
    : ageBand === 'under16' && !parentOk ? [t('parentTitle'), t('parentText')]
    : null;
  if (session && ageBand && !blocked && !aiConsent && askAi) return (
    <Screen tabs footer={<><Button title={t('allow')} onPress={() => set({ aiConsent: true })} /><Button variant="ghost" title={t('deny')} onPress={() => setAskAi(false)} /></>}>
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
  const ai = !blocked && aiConsent;

  const quick = (i: number) => {
    const course = model ?? 'L';
    const c = courseInfo(lang, course);
    const id = nextMission(course, done);
    const next = id ? lesson(lang, id, t) : null;
    const reply = [c.first, c.price, c.customers, c.legal, next ? `${next.title}: ${next.task}` : t('allDone')][i];
    setMsgs((m) => [...m, { role: 'user', content: t(`h${i}`), local: true }, { role: 'assistant', content: reply, local: true }]);
  };

  const send = async () => {
    if (busy || !text.trim()) return;
    const next: Msg[] = [...msgs, { role: 'user', content: text.trim() }];
    setMsgs(next); setText(''); setBusy(true); setNote('');
    await flush(); // the server must know the consent and the age first
    const { data, error } = await supabase!.functions.invoke('coach', { body: { messages: next.filter((m) => !m.local).map(({ role, content }) => ({ role, content })), tone, mode } });
    if (error) { setNote((error as any).context?.status === 429 ? 'limit' : isOffline(error) ? 'offline' : 'error'); setMsgs(msgs); setText(next[next.length - 1].content); }
    else setMsgs([...next, { role: 'assistant', content: data.reply }]);
    setBusy(false);
  };

  return (
    <Screen tabs pinned={ai} back={() => { Keyboard.dismiss(); router.navigate('/(tabs)'); }} footer={ai ? (
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
        <Input value={text} onChangeText={setText} placeholder={t(msgs.length ? 'askMore' : 'askCoach')} maxLength={800} multiline style={{ flex: 1, borderRadius: 28 }} />
        <Pressable accessibilityRole="button" accessibilityLabel={t('send')} onPress={send} disabled={busy || !text.trim()} style={{ opacity: busy || !text.trim() ? 0.45 : 1 }}>
          <Silver style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}><Icon name="send" color={C.ink} /></Silver>
        </Pressable>
      </View>
    ) : blocked?.[2] ? <Button title={blocked[2][0]} onPress={blocked[2][1]} />
      : !blocked ? <Button title={t('allow')} onPress={() => setAskAi(true)} /> : undefined}>
      <Navy style={{ alignSelf: 'center', borderRadius: 20, overflow: 'hidden', paddingHorizontal: 18, paddingVertical: 8 }}><P bold>{coachName}</P></Navy>
      <P dim small center>{ai ? t(mode === 'sales' ? 'salesOn' : 'aiNote') : blocked?.[1] ?? t('quick')}</P>
      {msgs.length ? null : <View style={{ marginTop: 16, gap: 16 }}>{coachAvatar === 'bull' ? <Mascot size={150} /> : <Avatar id={coachAvatar} size={110} />}<H center size={22}>{t('hello').replace('{n}', coachName)}</H></View>}
      {msgs.map((m, i) => m.role === 'user'
        ? <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: C.navy, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20, borderBottomRightRadius: 4 }}><P>{m.content}</P></View>
        : <Card key={i}><P>{m.content}</P></Card>)}
      {busy ? <ActivityIndicator color={C.text} /> : null}
      {note ? <P center>{t(note)}</P> : null}
      {note === 'limit' ? <Button title={t('plans')} onPress={() => router.push('/paywall')} /> : null}
      <P dim small>{t('quick')}</P>
      <Chips items={[0, 1, 2, 3, 4].map((i) => [i, t(`h${i}`)] as [number, string])} value={-1} onChange={quick} />
    </Screen>
  );
}
