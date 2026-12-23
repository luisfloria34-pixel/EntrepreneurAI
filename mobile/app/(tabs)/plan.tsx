import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { C, Navy, P, Screen, Silver, Title } from '../../src/ui';

export default function Plan() {
  const { t, done } = useStore();
  const all = Array.from({ length: MISSIONS }, (_, i) => i + 1);
  const next = all.find((m) => !done.includes(m));
  return (
    <Screen tabs gap={10}>
      <Title>{t('yourPlan')}</Title>
      <Silver style={{ borderRadius: 22, padding: 18, gap: 4 }}>
        <Text style={{ color: C.ink, fontSize: 44, fontWeight: '800' }}>{Math.round((done.length / MISSIONS) * 100)}%</Text>
        <Text style={{ color: C.ink, fontSize: 15, fontWeight: '800' }}>{t('goal')}</Text>
      </Silver>
      {all.map((m) => {
        const ok = done.includes(m);
        return (
          <Pressable key={m} accessibilityRole="button" disabled={!ok && m !== next} onPress={() => router.push(`/lesson/${m}`)} style={{ opacity: ok || m === next ? 1 : 0.6 }}>
            <Navy style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: 18, overflow: 'hidden', borderWidth: m === next ? 1 : 0, borderColor: C.soft }}>
              <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFF', fontWeight: '800' }}>{ok ? '✓' : m}</Text></View>
              <View style={{ flex: 1 }}>
                <P bold>{t(`l${m}t`)}</P>
                <P dim small>{ok ? '✓' : m === next ? `${t('today')} · ${t('min10')}` : t('open')}</P>
              </View>
            </Navy>
          </Pressable>
        );
      })}
    </Screen>
  );
}
