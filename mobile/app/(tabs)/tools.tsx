import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useStore } from '../../src/lib/store';
import { Navy, P, Screen, Silver, Title } from '../../src/ui';

// [title key, description key, target]
const TOOLS: [string, string, Href][] = [
  ['courses', 'coursesD', '/courses'], ['myGoal', 'myGoalD', '/goal'], ['earnings', 'earningsD', '/earnings'], ['myBons', 'bonsD', '/bons'],
  ['coachChat', 'coachChatD', '/chat'], ['sales', 'salesD', '/training'], ['calc', 'calcD', '/calc'], ['finder', 'finderD', '/quiz'],
  ['review', 'reviewD', '/review'], ['cards', 'cardsD', '/cards'], ['words', 'wordsD', '/words'], ['tabCommunity', 'communityD', '/community'],
];

export default function Tools() {
  const { t } = useStore();
  return (
    <Screen tabs gap={14}>
      <Title>{t('tabTools')}</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {TOOLS.map(([key, sub, href]) => (
          <Pressable key={key} accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => ({ width: '48%', opacity: pressed ? 0.7 : 1 })}>
            <Navy style={{ minHeight: 112, borderRadius: 20, padding: 16, gap: 4, borderWidth: 1, borderColor: 'rgba(170,190,240,0.18)', overflow: 'hidden' }}>
              <Silver style={{ width: 28, height: 6, borderRadius: 3, marginBottom: 10 }} />
              <P bold>{t(key)}</P>
              <P dim small>{t(sub)}</P>
            </Navy>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
