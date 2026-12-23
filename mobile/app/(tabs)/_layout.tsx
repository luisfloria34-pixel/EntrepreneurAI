import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useStore } from '../../src/lib/store';
import { C } from '../../src/ui';

const icon = (g: string) => ({ color }: { color: unknown }) => <Text style={{ color: color as string, fontSize: 20 }}>{g}</Text>;

export default function TabsLayout() {
  const { t } = useStore();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: '#05070F', borderTopColor: '#1F3A6E' }, tabBarActiveTintColor: C.text, tabBarInactiveTintColor: C.sub }}>
      <Tabs.Screen name="index" options={{ title: t('tabToday'), tabBarIcon: icon('◆') }} />
      <Tabs.Screen name="coach" options={{ title: t('tabCoach'), tabBarIcon: icon('●') }} />
      <Tabs.Screen name="community" options={{ title: t('tabCommunity'), tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabProfile'), tabBarIcon: icon('■') }} />
    </Tabs>
  );
}
