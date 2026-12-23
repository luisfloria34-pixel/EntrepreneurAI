import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, Share, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { dayKey, liveStreak, MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, C, Card, goBack, H, Icon, Input, Option, P, Screen, Title } from '../../src/ui';

const RIGHT = 1; // o1 is correct in every mission; display order rotates
const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

export default function Lesson() {
  const { t, complete, session, done, streak, lastDay } = useStore();
  const n = Math.min(MISSIONS, Math.max(1, Number(useLocalSearchParams<{ id: string }>().id) || 1));
  const [step, setStep] = useState<'learn' | 'quiz' | 'task' | 'done'>('learn');
  const [answer, setAnswer] = useState<number | null>(null);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const first = useRef(done.length === 0);
  const print = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (step === 'done') Animated.timing(print, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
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

  if (step === 'done') {
    const days = liveStreak(streak, lastDay, dayKey());
    const ink = { color: '#161513', fontFamily: MONO, fontSize: 15 } as const;
    const line = <View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#161513' }} />;
    const row = (a: string, b: string, big?: boolean) => (
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text style={[ink, big && { fontSize: 20, fontWeight: '700' }]}>{a}</Text><Text style={[ink, { fontWeight: '700' }, big && { fontSize: 20 }]}>{b}</Text>
      </View>
    );
    return (
      <Screen gap={20} footer={<>
        <Button title={t('share')} onPress={() => { Share.share({ message: `EntrepreneurAI · ${t(`l${n}t`)} · +50 XP · ${days} ${t(days === 1 ? 'streakDay' : 'streakDays')}` }).catch(() => {}); }} />
        <Button variant="link" title={t('next')} onPress={leave} />
      </>}>
        <View style={{ marginTop: 14 }}><H center size={44}>{t('kaching')}</H></View>
        <View style={{ marginHorizontal: 18, overflow: 'hidden' }}>
          <Animated.View style={{ transform: [{ translateY: print.interpolate({ inputRange: [0, 1], outputRange: [-420, 0] }) }] }}>
            <View style={{ backgroundColor: '#FFFFFF', padding: 22, paddingTop: 28, gap: 12 }}>
              <Text style={[ink, { textAlign: 'center', fontWeight: '700', fontSize: 18 }]}>EntrepreneurAI</Text>
              <Text style={[ink, { textAlign: 'center', fontSize: 12 }]}>{t('reward')} · NR. {String(n).padStart(3, '0')}</Text>
              {line}
              <Text style={{ color: '#161513', fontSize: 27, lineHeight: 31, fontWeight: '800' }}>{t(`l${n}t`)}</Text>
              {row(t('mission'), `${n} / ${MISSIONS}`)}
              {row(t('proofDone'), '✓')}
              {line}
              {row(t('total'), '+50 XP', true)}
              {row('Streak', `${days} ${t(days === 1 ? 'streakDay' : 'streakDays').replace(/ Streak| streak/i, '')}`)}
            </View>
            <Svg width="100%" height={12} viewBox="0 0 280 12" preserveAspectRatio="none">
              <Path fill="#FFFFFF" d="M0 0H280V12L260 4L240 12L220 4L200 12L180 4L160 12L140 4L120 12L100 4L80 12L60 4L40 12L20 4L0 12Z" />
            </Svg>
          </Animated.View>
        </View>
      </Screen>
    );
  }

  if (step === 'learn') return (
    <Screen back footer={<Button title={t('quickTest')} onPress={() => setStep('quiz')} />}>
      <H>{t(`l${n}t`)}</H>
      <Card><P style={{ fontSize: 20, lineHeight: 29 }}>{t(`l${n}l`)}</P></Card>
      <Card><P bold>{t('example')}</P><P dim>{t(`l${n}e`)}</P></Card>
      <Card><P bold>{t('remember')}</P><P dim>{t(`l${n}r`)}</P></Card>
    </Screen>
  );
  if (step === 'quiz') return (
    <Screen back={() => setStep('learn')} footer={<Button title={t('toMission')} disabled={answer !== RIGHT} onPress={() => setStep('task')} />}>
      <H>{t(`l${n}z`)}</H>
      {[0, 1, 2].map((k) => (k + n) % 3).map((i) => <Option key={i} title={t(`l${n}o${i}`)} on={answer === i} onPress={() => choose(i)} />)}
      {answer === null ? null : (
        <Card><P><P bold>{t(answer === RIGHT ? 'right' : 'wrong')} </P>{answer === RIGHT ? t(`l${n}w`) : ''}</P></Card>
      )}
    </Screen>
  );
  return (
    <Screen back={() => setStep('quiz')} gap={14} footer={<Button title={t('sendProof')} disabled={busy || (!photo && note.trim().length < 3)} onPress={finish} />}>
      <P dim small>{t('mission').toUpperCase()} {n}</P>
      <Title size={34}>{t('proofTitle')}</Title>
      <P>{t(`l${n}k`)}</P>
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
