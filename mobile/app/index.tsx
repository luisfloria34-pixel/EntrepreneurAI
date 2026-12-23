import { Redirect, router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useStore } from '../src/lib/store';
import { Button, H, Logo, P, Screen } from '../src/ui';

export default function Welcome() {
  const { ready, model, t } = useStore();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(a, { toValue: 1, useNativeDriver: true }).start(); }, [a]);
  if (!ready) return null;
  if (model) return <Redirect href="/(tabs)" />;
  return (
    <Screen footer={<>
      <Button title={t('start')} onPress={() => router.push('/quiz')} />
      <Button ghost title={t('signin')} onPress={() => router.push('/save?mode=signin')} />
    </>}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <Animated.View style={{ opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1.3, 1] }) }] }}><Logo size={120} /></Animated.View>
        <H>{t('welcome')}</H>
        <P dim>{t('tagline')}</P>
      </View>
    </Screen>
  );
}
