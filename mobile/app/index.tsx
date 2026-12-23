import { Redirect, router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Easing, View } from 'react-native';
import { useStore } from '../src/lib/store';
import { Button, C, H, LogoBar, P, Screen } from '../src/ui';

export default function Welcome() {
  const { ready, synced, session, model, ageBand, t } = useStore();
  const bars = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const text = useRef(new Animated.Value(0)).current;
  const show = ready && synced && !model && !session;

  useEffect(() => {
    if (!show) return;
    Animated.sequence([
      Animated.stagger(180, bars.map((v) => Animated.spring(v, { toValue: 1, friction: 6, useNativeDriver: true }))),
      Animated.timing(text, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [show, bars, text]);

  if (!ready || !synced) return <Screen><ActivityIndicator color={C.text} style={{ marginTop: 200 }} /></Screen>;
  if (session && !ageBand) return <Redirect href="/age" />;
  if (model) return <Redirect href="/(tabs)" />;
  if (session) return <Redirect href="/quiz" />;
  return (
    <Screen footer={<Animated.View style={{ opacity: text, gap: 10 }}>
      <Button title={t('start')} onPress={() => router.push('/quiz')} />
      <Button ghost title={t('signin')} onPress={() => router.push('/save?mode=signin')} />
    </Animated.View>}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <View style={{ gap: 16 }}>
          {bars.map((v, i) => (
            <Animated.View key={i} style={{ opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [i % 2 ? 220 : -220, 0] }) }] }}>
              <LogoBar index={i} />
            </Animated.View>
          ))}
        </View>
        <Animated.View style={{ opacity: text, gap: 12, alignItems: 'center' }}>
          <H>{t('welcome')}</H>
          <P dim>{t('tagline')}</P>
        </Animated.View>
      </View>
    </Screen>
  );
}
