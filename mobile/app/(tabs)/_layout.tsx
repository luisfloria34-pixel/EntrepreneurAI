import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { C } from '../../src/ui';

const icon = (name: keyof typeof Ionicons.glyphMap) => ({ color }: { color: unknown }) => <Ionicons name={name} size={22} color={color as string} />;

export default function TabsLayout() {
  const { t } = useStore();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: '#05070F', borderTopColor: '#1F3A6E' }, tabBarActiveTintColor: C.text, tabBarInactiveTintColor: C.sub }}>
      <Tabs.Screen name="index" options={{ title: t('tabToday'), tabBarIcon: icon('flame') }} />
      <Tabs.Screen name="coach" options={{ title: t('tabCoach'), tabBarIcon: icon('chatbubble-ellipses') }} />
      <Tabs.Screen name="community" options={{ title: t('tabCommunity'), tabBarIcon: icon('people') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabProfile'), tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
