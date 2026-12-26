// Pick the colours of the app. Every tap shows the real thing at once.
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, View } from 'react-native';
import { BG, LOOK_NAMES, LOOKS, shift } from '../src/look';
import { useStore } from '../src/lib/store';
import { Button, C, goBack, Icon, P, Pressable, Screen, Silver, tap, Title } from '../src/ui';

export default function LookScreen() {
  const { t, look, set } = useStore();
  const first = useLocalSearchParams<{ first?: string }>().first === '1';
  return (
    <Screen back footer={<Button title={t(first ? 'letsGo' : 'save')} onPress={() => (first ? router.dismissTo('/(tabs)') : goBack())} />}>
      <Title size={34}>{t('lookT')}</Title>
      <P dim>{t('lookSub')}</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
        {LOOKS.map((l) => {
          const on = l === look;
          return (
            <Pressable key={l} accessibilityRole="button" accessibilityLabel={LOOK_NAMES[l]} accessibilityState={{ selected: on }} onPress={() => { tap(); set({ look: l }); }} style={({ pressed }) => ({ flexGrow: 1, flexBasis: '45%', opacity: pressed ? 0.8 : 1 })}>
              <View style={{ height: 168, borderRadius: 24, borderWidth: 2.5, borderColor: on ? C.soft : shift('#2B4A8C', l), overflow: 'hidden', backgroundColor: C.bg }}>
                <Image source={BG[l]} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" />
                <View style={{ flex: 1, padding: 14, gap: 9 }}>
                  <Silver style={{ height: 13, width: '62%', borderRadius: 6 }} />
                  <LinearGradient colors={[shift('#2B4F96', l), shift('#14264F', l)]} style={{ flex: 1, borderRadius: 14, padding: 10, gap: 7 }}>
                    <View style={{ height: 6, width: '80%', borderRadius: 3, backgroundColor: C.text, opacity: 0.85 }} />
                    <View style={{ height: 6, width: '55%', borderRadius: 3, backgroundColor: C.text, opacity: 0.4 }} />
                  </LinearGradient>
                  <Silver style={{ height: 26, borderRadius: 11 }} />
                </View>
                {on ? <Silver style={{ position: 'absolute', right: 10, top: 10, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={17} color={C.ink} /></Silver> : null}
              </View>
              <P bold center style={{ marginTop: 6 }}>{LOOK_NAMES[l]}</P>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}
