// One step of a business: watch the film, do it, send a photo as proof. Questions come in the exam of the chapter.
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, View } from 'react-native';
import { BonShot, useShareBon, type BonData } from '../../src/bon';
import { CoachBubble } from '../../src/coach';
import { courseInfo, lesson, position } from '../../src/content';
import { dayKey, levelOf, liveStreak, mayOpen, MISSIONS } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { STILLS } from '../../src/video/stills';
import { Benefit, Button, C, Card, goBack, H, Hero, Icon, Input, P, Pressable, Screen, Silver, Title } from '../../src/ui';
import { tone } from '../../src/look';

export default function Lesson() {
  const { t, lang, model, complete, known, done, streak, lastDay, videoAt, remind } = useStore();
  const params = useLocalSearchParams<{ id: string; step?: string }>();
  const n = Number(params.id) || 1;
  const course = model ?? 'L';
  const plan = usePlan();
  const l = lesson(lang, n, t) ?? lesson(lang, 1, t)!;
  const nr = position(course, n) || n % 100;
  const seen = videoAt[n] === -1;
  const sent = done.includes(n);
  const [step, setStep] = useState<'film' | 'task' | 'done'>(params.step === 'task' && !sent ? 'task' : 'film');
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const first = useRef(done.length === 0);
  const print = useRef(new Animated.Value(0)).current;
  const days = liveStreak(streak, lastDay, dayKey());
  const data: BonData = {
    kind: `${t('reward')} · #${String(Math.max(1, done.indexOf(n) + 1)).padStart(3, '0')}`, title: l.title,
    rows: [[t('mission'), `${nr} / ${MISSIONS}`], [t('bonModelL'), courseInfo(lang, course).name], [t('proofDone'), '✓']],
    total: [t('total'), '+50 XP'], foot: ['Streak', String(days)],
  };
  const { ref, share } = useShareBon(data);

  useEffect(() => {
    if (step === 'done') Animated.timing(print, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [step, print]);

  const take = async (camera: boolean) => {
    setMsg('');
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setMsg(t('camOff'));
      // the system photo picker needs no permission
      const r = await (camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync)({ mediaTypes: ['images'], quality: 0.5 });
      if (!r.canceled) setPhoto(r.assets[0]);
    } catch { setMsg(t('camOff')); }
  };
  const finish = () => {
    complete(n, { uri: photo!.uri, type: photo!.mimeType ?? 'image/jpeg' }, note.trim() || undefined);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setStep('done');
    // a good moment to ask for reminders: the first win is just made
    setTimeout(() => { remind(true); }, 1600);
  };
  const leave = () => (first.current && !known ? router.replace('/save') : goBack());

  if (step === 'done') return (
    <Screen page={step} gap={20} footer={<>
      <Button title={t('shareBon')} onPress={share} />
      <Button variant="link" title={t('next')} onPress={leave} />
    </>}>
      <View style={{ marginTop: 14 }}><H center size={44}>{t('kaching')}</H></View>
      <View style={{ overflow: 'hidden' }}>
        <Animated.View style={{ transform: [{ translateY: print.interpolate({ inputRange: [0, 1], outputRange: [-460, 0] }) }] }}>
          <BonShot ref={ref} data={data} />
        </Animated.View>
      </View>
      <CoachBubble mood="happy" text={t(days > 1 ? 'cl_proofN' : 'cl_proof').replace('{n}', String(days))} />
    </Screen>
  );

  if (!sent && plan !== undefined && !mayOpen(plan, levelOf(n), true)) return (
    <Screen back footer={<Button title={t('plans')} onPress={() => router.push('/paywall')} />}>
      <Hero icon="crown" title={l.title} sub={t('lockPlus')} />
    </Screen>
  );

  if (step === 'film') return (
    <Screen page={step} back footer={seen && !sent ? <>
      <Button title={t('sendPhoto')} onPress={() => setStep('task')} />
      <Button variant="link" title={t('watchAgain')} onPress={() => router.push(`/video/${n}`)} />
    </> : <>
      <Button title={t(sent ? 'watchAgain' : 'watch')} onPress={() => router.push(sent ? `/video/${n}?c=${course}` : `/video/${n}`)} />
      {sent ? <Button variant="link" title={t('shareBon')} onPress={() => router.push(`/bon?id=${n}`)} /> : null}
    </>}>
      <P dim small>{t('mission').toUpperCase()} {nr} · {t('min10')}</P>
      <Title size={34}>{l.title}</Title>
      <Pressable accessibilityRole="button" accessibilityLabel={t('watch')} onPress={() => router.push(sent ? `/video/${n}?c=${course}` : `/video/${n}`)} style={{ aspectRatio: 16 / 9, borderRadius: 22, borderWidth: 2, borderColor: tone('#2B4A8C'), backgroundColor: tone('#060A18'), overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {STILLS[n] ? <Image source={STILLS[n]} style={{ position: 'absolute', width: '100%', height: '100%' }} /> : null}
        <Silver style={{ width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' }}><Icon name={seen || sent ? 'check' : 'play'} size={34} color={C.ink} /></Silver>
      </Pressable>
      <Card style={{ gap: 14 }}>
        <Benefit icon={seen || sent ? 'check' : 'play'} title={t('watch')} />
        <Benefit icon={sent ? 'check' : 'hand'} title={l.task} />
        <Benefit icon={sent ? 'check' : 'camera'} title={t('sendPhoto')} />
      </Card>
    </Screen>
  );
  return (
    <Screen page={step} back={() => setStep('film')} gap={14} footer={<Button title={t('sendPhoto')} disabled={!photo} onPress={finish} />}>
      <P dim small>{t('mission').toUpperCase()} {nr}</P>
      <Title size={34}>{t('proofTitle')}</Title>
      <CoachBubble text={l.task} />
      <Pressable accessibilityRole="button" accessibilityLabel={t('takePhoto')} onPress={() => take(true)} style={{ height: 220, borderRadius: 24, borderWidth: 3, borderStyle: photo ? 'solid' : 'dashed', borderColor: C.soft, backgroundColor: tone('#0E1730'), alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'hidden' }}>
        {photo ? <Image source={{ uri: photo.uri }} style={{ width: '100%', height: '100%' }} /> : <><Icon name="camera" size={52} color={C.soft} /><P bold>{t('takePhoto')}</P></>}
      </Pressable>
      <Button variant="ghost" title={t('pickPhoto')} onPress={() => take(false)} />
      {msg ? <P style={{ color: C.warn }}>{msg}</P> : null}
      <P bold>{t('proofNote')}</P>
      <Input value={note} onChangeText={setNote} multiline maxLength={500} accessibilityLabel={t('proofNote')} style={{ minHeight: 80 }} />
      <P dim small>{t('proofHint')}</P>
    </Screen>
  );
}
