import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Text, View } from 'react-native';
import { dayKey, liveStreak, MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, C, Card, H, Option, P, Screen } from '../../src/ui';

const RIGHT = 1; // o1 is correct in every mission; display order rotates

export default function Lesson() {
  const { t, complete, session, done, streak, lastDay } = useStore();
  const n = Math.min(MISSIONS, Math.max(1, Number(useLocalSearchParams<{ id: string }>().id) || 1));
  const [step, setStep] = useState<'learn' | 'quiz' | 'task' | 'done'>('learn');
  const [answer, setAnswer] = useState<number | null>(null);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const first = useRef(done.length === 0);
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (step === 'done') Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [step, pop]);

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
      await complete(n, path);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setStep('done');
    } catch { setError(true); } finally { setBusy(false); }
  };
  const leave = () => (first.current && !session ? router.replace('/save') : router.back());

  if (step === 'done') return (
    <Screen footer={<Button title={t('next')} onPress={leave} />}>
      <Animated.View style={{ alignItems: 'center', marginTop: 24, transform: [{ scale: pop }] }}>
        <Text style={{ fontSize: 96 }}>🔥</Text>
        <H>{liveStreak(streak, lastDay, dayKey())} {t(liveStreak(streak, lastDay, dayKey()) === 1 ? 'streakDay' : 'streakDays')}</H>
      </Animated.View>
      <View style={{ backgroundColor: '#F4F5F7', borderRadius: 6, padding: 22, gap: 8, marginHorizontal: 12 }}>
        {[[t('receipt'), ''], [`${t('mission')} ${n}`, '✓'], [t('proofDone'), '✓'], ['XP', '+50']].map(([a, b]) => (
          <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: '#10131A', fontWeight: '700' }}>{a}</Text><Text style={{ color: '#10131A', fontWeight: '800' }}>{b}</Text>
          </View>
        ))}
      </View>
      <P dim>{t('keepGoing')}</P>
    </Screen>
  );

  const bar = (
    <View style={{ flexDirection: 'row', gap: 5 }}>
      {['learn', 'quiz', 'task'].map((s, i) => <View key={s} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= ['learn', 'quiz', 'task'].indexOf(step) ? '#C8CED8' : C.navy }} />)}
    </View>
  );
  const back = <Button ghost title={t('back')} onPress={() => (step === 'learn' ? router.back() : setStep(step === 'task' ? 'quiz' : 'learn'))} />;

  if (step === 'learn') return (
    <Screen footer={<><Button title={t('next')} onPress={() => setStep('quiz')} />{back}</>}>
      {bar}<H>{t(`l${n}t`)}</H>
      <Card><P dim>{t('learn')}</P><P>{t(`l${n}l`)}</P></Card>
      <Card><P dim>{t('remember')}</P><P>{t(`l${n}r`)}</P></Card>
    </Screen>
  );
  if (step === 'quiz') return (
    <Screen footer={<><Button title={t('toTask')} disabled={answer !== RIGHT} onPress={() => setStep('task')} />{back}</>}>
      {bar}<P dim>{t('quiz')}</P><H>{t(`l${n}z`)}</H>
      {[0, 1, 2].map((k) => (k + n) % 3).map((i) => <Option key={i} title={t(`l${n}o${i}`)} on={answer === i} onPress={() => choose(i)} />)}
      {answer === null ? null : <P>{t(answer === RIGHT ? 'right' : 'wrong')}</P>}
    </Screen>
  );
  return (
    <Screen footer={<>
      <Button ghost title={t('pickPhoto')} onPress={pick} />
      <Button title={t('done')} disabled={!photo || busy} onPress={finish} />
      {back}
    </>}>
      {bar}<H>{t('proofTitle')}</H>
      <Card><P dim>{t('yourTask')}</P><P>{t(`l${n}k`)}</P></Card>
      <P dim>{t('proofHint')}</P>
      {photo ? <Image source={{ uri: photo.uri }} style={{ height: 220, borderRadius: 18 }} /> : null}
      {error ? <P>{t('error')}</P> : null}
    </Screen>
  );
}
