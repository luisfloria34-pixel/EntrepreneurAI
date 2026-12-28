// One step of a business: watch the film, do it, send a photo as proof. Questions come in the exam of the chapter.
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { CoachBubble } from '../../src/coach';
import { lesson, position } from '../../src/content';
import { promptFile } from '../../src/content/prompts';
import { addDays, dayKey, gate, levelOf, liveStreak, mayOpen, nextStep, openTask, stepsToCert } from '../../src/lib/logic';
import { usePlan, useTrial } from '../../src/lib/plan';
import { DeadlineCard, OpensCard } from '../../src/deadline';
import { MiniStart } from '../../src/ministart';
import { FlameCard } from '../../src/flamecard';
import { Mascot } from '../../src/mascot';
import { useStore } from '../../src/lib/store';
import { still } from '../../src/video/stills';
import { Benefit, Button, C, Card, Flame, goBack, H, Hero, Icon, IconTile, Input, P, Pressable, Screen, Silver, Title } from '../../src/ui';
import { tone } from '../../src/look';

export default function Lesson() {
  const { t, lang, model, complete, known, done, exams, streak, lastDay, videoAt, remind, proofs, due, shields, frozen } = useStore();
  const params = useLocalSearchParams<{ id: string; step?: string }>();
  const n = Number(params.id) || 1;
  const course = model ?? 'L';
  const plan = usePlan();
  const trial = useTrial();
  const l = lesson(lang, n, t) ?? lesson(lang, 1, t)!;
  const nr = position(course, n) || n % 100;
  const seen = videoAt[n] === -1;
  const sent = done.includes(n);
  const [step, setStep] = useState<'film' | 'task' | 'done'>(params.step === 'task' && !sent ? 'task' : 'film');
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const first = useRef(done.length === 0);
  const days = liveStreak(streak, lastDay, dayKey(), shields);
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

  const cert = stepsToCert(course, done, exams);
  const x = { course, done, exams, proofs, due };
  const task = openTask(x), lock = gate(n, x, dayKey());
  if (step === 'done') return (
    <Screen page={step} gap={16} footer={<Button title={t('next')} onPress={leave} />}>
      <View style={{ marginTop: 26 }}><Mascot size={210} mood="happy" /></View>
      <Title size={40} center>{t('stepDone')}</Title>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[[<Icon key="i" name="bolt" color={C.soft} />, '+50', 'XP'], [<Flame key="i" size={24} />, String(days), t('streakDays')]].map(([icon, v, l]) => (
          <Card key={String(l)} style={{ flex: 1, alignItems: 'center', gap: 2 }}>{icon}<H size={28}>{v}</H><P dim small center>{l}</P></Card>
        ))}
      </View>
      <CoachBubble mood="happy" text={t(days > 1 ? 'cl_proofN' : 'cl_proof').replace('{n}', String(days))} />
      {frozen.includes(addDays(dayKey(), -1)) ? <P center bold>{t('shUsed')}</P> : null}
      {nextStep(course, done, exams)?.kind === 'film' ? <OpensCard /> : null}
      {cert ? <P dim center>{t(cert.left > 1 ? 'certLeft' : 'certLeft1').replace('{n}', String(cert.left))}</P> : null}
      {plan === null || typeof trial === 'number' ? <FlameCard /> : null}
    </Screen>
  );

  if (!sent && plan !== undefined && !mayOpen(plan, levelOf(n), true)) return (
    <Screen back footer={<Button title={t('plans')} onPress={() => router.push('/paywall')} />}>
      <Hero icon="crown" title={l.title} sub={t('lockPlus')} />
    </Screen>
  );

  // one lesson a day, and only after the proof of the last one
  if (!sent && lock !== 'open') return (
    <Screen back footer={lock === 'task'
      ? <Button title={t('toTask')} onPress={() => router.replace(`/lesson/${task!.id}?step=task`)} />
      : <Button variant="ghost" title={t('cards')} onPress={() => router.replace('/cards')} />}>
      <Hero icon="lock" title={l.title} sub={lock === 'task' ? t('lockTask').replace('{v}', lesson(lang, task!.id, t)?.title ?? '') : t(lock === 'tomorrow' ? 'lockDay' : 'lockStep')} />
      {lock === 'task' ? <DeadlineCard due={task!} /> : lock === 'tomorrow' ? <OpensCard /> : null}
    </Screen>
  );

  if (step === 'film') return (
    <Screen page={step} back footer={seen && !sent ? <>
      <Button title={t('sendPhoto')} onPress={() => setStep('task')} />
      <Button variant="link" title={t('watchAgain')} onPress={() => router.push(`/video/${n}`)} />
    </> : <>
      <Button title={t(sent ? 'watchAgain' : 'watch')} onPress={() => router.push(sent ? `/video/${n}?c=${course}` : `/video/${n}`)} />
    </>}>
      <P dim small>{t('mission').toUpperCase()} {nr} · {t('min10')}</P>
      <Title size={34}>{l.title}</Title>
      {task?.id === n ? <DeadlineCard due={task} /> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={t('watch')} onPress={() => router.push(sent ? `/video/${n}?c=${course}` : `/video/${n}`)} style={{ aspectRatio: 16 / 9, borderRadius: 22, borderWidth: 2, borderColor: tone('#2B4A8C'), backgroundColor: tone('#060A18'), overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {still(n, lang) ? <Image source={still(n, lang)} style={{ position: 'absolute', width: '100%', height: '100%' }} /> : null}
        <Silver style={{ width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' }}><Icon name={seen || sent ? 'check' : 'play'} size={34} color={C.ink} /></Silver>
      </Pressable>
      <Card style={{ gap: 14 }}>
        <Benefit icon={seen || sent ? 'check' : 'play'} title={t('watch')} />
        <Benefit icon={sent ? 'check' : 'hand'} title={l.task} />
        <Benefit icon={sent ? 'check' : 'camera'} title={t('sendPhoto')} />
      </Card>
      {promptFile(n, lang) ? (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/prompt/${n}`)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: C.soft }}><IconTile name="doc" silver /><View style={{ flex: 1 }}><P bold>{t('promptT')}</P><P dim small>{t('promptSub')}</P></View><Icon name="next" size={18} color={C.sub} /></Card>
        </Pressable>
      ) : null}
      <Card style={{ gap: 12, padding: 18 }}>
        <P>{l.learn}</P>
        <View style={{ gap: 3 }}><P dim small bold>{t('example')}</P><P>{l.example}</P></View>
        <View style={{ gap: 3 }}><P dim small bold>{t('remember')}</P><P bold>{l.remember}</P></View>
      </Card>
    </Screen>
  );
  return (
    <Screen page={step} back={() => setStep('film')} gap={14} footer={<Button title={t('sendPhoto')} disabled={!photo} onPress={finish} />}>
      <P dim small>{t('mission').toUpperCase()} {nr}</P>
      <Title size={34}>{t('proofTitle')}</Title>
      {task?.id === n ? <DeadlineCard due={task} /> : null}
      <CoachBubble text={l.task} />
      {photo ? null : <MiniStart />}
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
