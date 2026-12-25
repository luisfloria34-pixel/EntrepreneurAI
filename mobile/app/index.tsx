import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Text, View } from 'react-native';
import { Intro } from '../src/intro';
import { seen } from '../src/lib/seen';
import { useStore } from '../src/lib/store';
import { type Feature, useTour } from '../src/tour';
import { Brand, Button, C, P, Screen } from '../src/ui';

const START: Feature[] = ['missions', 'videos', 'coach', 'goal'];

export default function Welcome() {
  const { ready, synced, session, model, ageBand, t } = useStore();
  const [intro, setIntro] = useState(!seen.intro);
  const fade = useRef(new Animated.Value(seen.intro ? 1 : 0)).current;
  const tour = useTour(START, true);
  const show = ready && synced && !model && !session;

  useEffect(() => {
    if (!intro) Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [intro, fade]);

  if (!ready || !synced) return <Screen><ActivityIndicator color={C.text} style={{ marginTop: 200 }} /></Screen>;
  if (session && !ageBand) return <Redirect href="/age" />;
  if (model) return <Redirect href="/(tabs)" />;
  if (session) return <Redirect href="/quiz" />;

  if (intro && show) return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <Intro onDone={() => { seen.intro = true; setIntro(false); }} />
      </View>
    </Screen>
  );
  const link = (label: string, doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ textDecorationLine: 'underline', color: C.text }}>{label}</Text>;
  return (
    <Screen footer={<Animated.View style={{ opacity: fade, gap: 8 }}>
      <Button title={t('start')} onPress={() => router.push('/quiz')} />
      <Button variant="link" title={t('haveAccount')} onPress={() => router.push('/save?mode=signin')} />
      <P dim small center>{link(t('terms'), 'terms')}  ·  {link(t('privacy'), 'privacy')}</P>
    </Animated.View>}>
      <Animated.View style={{ flex: 1, gap: 12, opacity: fade }}>
        <Brand center />
        {tour.view}
      </Animated.View>
    </Screen>
  );
}
