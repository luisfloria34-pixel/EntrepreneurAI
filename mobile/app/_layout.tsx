import { router, Stack, type ErrorBoundaryProps } from 'expo-router';
import * as Orientation from 'expo-screen-orientation';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { listen } from '../src/lib/remind';
import { StoreProvider, useStore } from '../src/lib/store';
import { Button, Hero, Screen } from '../src/ui';

// shown instead of a white screen or a crash
function Crash({ retry }: { retry: () => void }) {
  const { t } = useStore();
  return <Screen footer={<Button title={t('crashBtn')} onPress={retry} />}><Hero icon="repeat" title={t('crashT')} sub={t('crashSub')} /></Screen>;
}
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <SafeAreaProvider><StoreProvider><Crash retry={() => { retry(); }} /></StoreProvider></SafeAreaProvider>;
}

export default function Layout() {
  useEffect(() => listen(() => router.navigate('/')), []); // a tapped reminder opens today's step
  // portrait everywhere; the video screen turns to landscape itself
  useEffect(() => { Orientation.lockAsync(Orientation.OrientationLock.PORTRAIT_UP).catch(() => {}); }, []);
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#03040A' } }}>
          {/* no slide and no swipe back: the phone rotates here */}
          {/* short side trips come up as a card: the phone dims and pushes back what is behind, a swipe down closes them */}
          {['certificate', 'legal', 'reminders'].map((n) => <Stack.Screen key={n} name={n} options={{ presentation: 'modal' }} />)}
          <Stack.Screen name="video/[id]" options={{ animation: 'none', gestureEnabled: false }} />
        </Stack>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
