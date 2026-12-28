import { router, Tabs, type Href } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../src/lib/store';
import { C, Icon, Pressable, tap, Text, toTop, useKeyboard, type IconName } from '../../src/ui';
import { tone } from '../../src/look';

// The order people know from other apps: home on the left, the thing you do in the middle, your profile on the right. Never more than five.
const TABS: Record<string, IconName> = { index: 'home', paths: 'paths', chat: 'chat', tools: 'tools', profile: 'user' };

function Bar({ state }: { state: { index: number; routes: { key: string; name: string }[] } }) {
  const { t, coachName } = useStore();
  const i = useSafeAreaInsets();
  if (useKeyboard()) return null;
  const label: Record<string, string> = { index: t('tabToday'), paths: t('tabPaths'), chat: coachName, tools: t('tabTools'), profile: t('tabProfile') };
  return (
    <View style={{ position: 'absolute', left: 16, right: 16, bottom: i.bottom + 8, flexDirection: 'row', padding: 6, borderRadius: 26, backgroundColor: tone('#0B1228'), borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
      {state.routes.map((r, n) => {
        const on = state.index === n;
        return (
          <Pressable key={r.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { tap(); if (on) return toTop(r.name); router.navigate(r.name === 'index' ? '/(tabs)' : (`/${r.name}` as Href)); }} style={{ flex: 1, alignItems: 'center', gap: 3, paddingVertical: 8, borderRadius: 18, backgroundColor: on ? C.navy : 'transparent' }}>
            <Icon name={TABS[r.name]} color={on ? '#FFFFFF' : C.sub} />
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2} style={{ fontSize: 11, fontWeight: '800', color: on ? '#FFFFFF' : C.sub }}>{label[r.name]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }} tabBar={(p) => <Bar {...(p as any)} />}>
      {Object.keys(TABS).map((n) => <Tabs.Screen key={n} name={n} />)}
    </Tabs>
  );
}
