import { Stack } from 'expo-router';
import * as Orientation from 'expo-screen-orientation';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider } from '../src/lib/store';

export default function Layout() {
  // portrait everywhere; the video screen turns to landscape itself
  useEffect(() => { Orientation.lockAsync(Orientation.OrientationLock.PORTRAIT_UP).catch(() => {}); }, []);
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#03040A' } }}>
          {/* no slide and no swipe back: the phone rotates here */}
          <Stack.Screen name="video/[id]" options={{ animation: 'none', gestureEnabled: false }} />
        </Stack>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
