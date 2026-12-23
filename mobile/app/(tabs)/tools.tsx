import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useStore } from '../../src/lib/store';
import { Navy, P, Screen, Silver, Title } from '../../src/ui';

const TOOLS: [string, Href][] = [
  ['coachChat', '/chat'], ['sales', '/chat?mode=sales'], ['calc', '/calc'], ['finder', '/quiz'],
  ['cards', '/cards'], ['words', '/words'], ['myBons', '/bons'], ['tabCommunity', '/community'],
];

export default function Tools() {
  const { t } = useStore();
  return (
    <Screen tabs gap={14}>
      <Title>{t('tabTools')}</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {TOOLS.map(([key, href]) => (
          <Pressable key={key} accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => ({ width: '48%', opacity: pressed ? 0.7 : 1 })}>
            <Navy style={{ minHeight: 112, borderRadius: 20, padding: 16, gap: 4, borderWidth: 1, borderColor: 'rgba(170,190,240,0.18)', overflow: 'hidden' }}>
              <Silver style={{ width: 28, height: 6, borderRadius: 3, marginBottom: 10 }} />
              <P bold>{t(key)}</P>
              <P dim small>{t(key === 'myBons' ? 'bonsD' : key === 'tabCommunity' ? 'communityD' : `${key}D`)}</P>
            </Navy>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
