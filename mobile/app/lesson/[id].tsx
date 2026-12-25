import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, View } from 'react-native';
import { BonShot, useShareBon, type BonData } from '../../src/bon';
import { answerOrder, courseInfo, lesson, position } from '../../src/content';
import { dayKey, liveStreak, MISSIONS } from '../../src/lib/logic';
import { hasVideo } from '../../src/video';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, C, Card, goBack, H, Icon, IconTile, Input, Option, P, Screen, Title } from '../../src/ui';

const RIGHT = 0; // options[0] is correct; the display order rotates

export default function Lesson() {
  const { t, lang, model, complete, session, done, streak, lastDay } = useStore();
  const params = useLocalSearchParams<{ id: string; step?: string }>();
  const n = Number(params.id) || 1;
  const course = model ?? 'L';
  const l = lesson(lang, n, t) ?? lesson(lang, 1, t)!;
  const nr = position(course, n) || n % 100;
  const [step, setStep] = useState<'learn' | 'quiz' | 'task' | 'done'>(params.step === 'task' ? 'task' : 'learn');
  const [answer, setAnswer] = useState<number | null>(null);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const first = useRef(done.length === 0);
  const print = useRef(new Animated.Value(0)).current;
  const days = liveStreak(streak, lastDay, dayKey());
  const data: BonData = {
    kind: `${t('reward')} · NR. ${String(Math.max(1, done.indexOf(n) + 1)).padStart(3, '0')}`, title: l.title,
    rows: [[t('mission'), `${nr} / ${MISSIONS}`], [t('bonModelL'), courseInfo(lang, course).name], [t('proofDone'), '✓']],
    total: [t('total'), '+50 XP'], foot: ['Streak', String(days)],
  };
  const { ref, share } = useShareBon(data);

  useEffect(() => {
    if (step === 'done') Animated.timing(print, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [step, print]);

  const choose = (i: number) => {
    setAnswer(i);
    Haptics.notificationAsync(i === RIGHT ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  const pick = async () => {
    // system photo picker: no library permission needed
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (!r.canceled) setPhoto(r.assets[0]);
  };
  const finish = async () => {
    setBusy(true); setError(false);
    try {
      let path: string | undefined;
      if (supabase && session && photo) {
        const type = photo.mimeType ?? 'image/jpeg';
        path = `${session.user.id}/${n}-${Date.now()}.${type.split('/')[1]}`;
        const data = await (await fetch(photo.uri)).arrayBuffer();
        const { error: up } = await supabase.storage.from('proofs').upload(path, data, { contentType: type });
        if (up) throw up;
      }
      await complete(n, path, note.trim() || undefined);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setStep('done');
    } catch { setError(true); } finally { setBusy(false); }
  };
  const leave = () => (first.current && !session ? router.replace('/save') : goBack());

  if (step === 'done') return (
    <Screen gap={20} footer={<>
      <Button title={t('shareBon')} onPress={share} />
      <Button variant="link" title={t('next')} onPress={leave} />
    </>}>
      <View style={{ marginTop: 14 }}><H center size={44}>{t('kaching')}</H></View>
      <View style={{ overflow: 'hidden' }}>
        <Animated.View style={{ transform: [{ translateY: print.interpolate({ inputRange: [0, 1], outputRange: [-460, 0] }) }] }}>
          <BonShot ref={ref} data={data} />
        </Animated.View>
      </View>
    </Screen>
  );

  if (step === 'learn') return (
    <Screen back footer={hasVideo(n) ? <>
      <Button title={`▶  ${t('watch')}`} onPress={() => router.push(`/video/${n}`)} />
      <Button variant="link" title={t('readOnly')} onPress={() => setStep('quiz')} />
    </> : <Button title={t('quickTest')} onPress={() => setStep('quiz')} />}>
      <P dim small>{t('mission').toUpperCase()} {nr} · {t('min10')}</P>
      <Title size={34}>{l.title}</Title>
      <Card><P style={{ fontSize: 20, lineHeight: 29 }}>{l.learn}</P></Card>
      <Card style={{ flexDirection: 'row', gap: 14 }}><IconTile name="hand" /><View style={{ flex: 1 }}><P bold>{t('example')}</P><P dim>{l.example}</P></View></Card>
      <Card style={{ flexDirection: 'row', gap: 14 }}><IconTile name="bulb" /><View style={{ flex: 1 }}><P bold>{t('remember')}</P><P dim>{l.remember}</P></View></Card>
    </Screen>
  );
  if (step === 'quiz') return (
    <Screen back={() => setStep('learn')} footer={<Button title={t('toMission')} disabled={answer !== RIGHT} onPress={() => setStep('task')} />}>
      <H>{l.question}</H>
      {answerOrder(n).map((i) => <Option key={i} title={l.options[i]} on={answer === i} onPress={() => choose(i)} />)}
      {answer === null ? null : (
        <Card><P><P bold>{t(answer === RIGHT ? 'right' : 'wrong')} </P>{answer === RIGHT ? l.why : ''}</P></Card>
      )}
    </Screen>
  );
  return (
    <Screen back={params.step === 'task' ? true : () => setStep('quiz')} gap={14} footer={<Button title={t('sendProof')} disabled={busy || (!photo && note.trim().length < 3)} onPress={finish} />}>
      <P dim small>{t('mission').toUpperCase()} {nr}</P>
      <Title size={34}>{t('proofTitle')}</Title>
      <P>{l.task}</P>
      <Pressable accessibilityRole="button" accessibilityLabel={t('photoShot')} onPress={pick} style={{ height: 200, borderRadius: 24, borderWidth: 3, borderStyle: 'dashed', borderColor: C.soft, backgroundColor: '#0E1730', alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'hidden' }}>
        {photo ? <Image source={{ uri: photo.uri }} style={{ width: '100%', height: '100%' }} /> : <><Icon name="camera" size={52} color={C.soft} /><P bold>{t('photoShot')}</P></>}
      </Pressable>
      <P bold>{t('heard')}</P>
      <Input value={note} onChangeText={setNote} multiline maxLength={500} accessibilityLabel={t('heard')} style={{ minHeight: 100 }} />
      <P dim small>{t('proofHint')}</P>
      {error ? <P>{t('error')}</P> : null}
    </Screen>
  );
}
