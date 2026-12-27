import { router, type Href } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { useStore } from '../../src/lib/store';
import { IconTile, Navy, P, Pressable, Screen, Title, type IconName } from '../../src/ui';
import { tone } from '../../src/look';

// [icon, title key, description key, target]
const TOOLS: [IconName, string, string, Href][] = [
  ['doc', 'promptsT', 'promptsD', '/prompts'], ['store', 'appsT', 'appsD', '/apps'],
  ['swap', 'courses', 'coursesD', '/courses'], ['target', 'myGoal', 'myGoalD', '/goal'], ['coins', 'earnings', 'earningsD', '/earnings'], ['crown', 'certs', 'certsD', '/certificates'],
  ['chat', 'coachChat', 'coachChatD', '/chat'], ['talk', 'sales', 'salesD', '/training'], ['calc', 'bizNums', 'bizNumsD', '/numbers'], ['bulb', 'caseT', 'caseD', '/cases'], ['calc', 'calc', 'calcD', '/calc'], ['bulb', 'finder', 'finderD', '/quiz'],
  ['repeat', 'review', 'reviewD', '/review'], ['cards', 'cards', 'cardsD', '/cards'], ['book', 'words', 'wordsD', '/words'], ['users', 'tabCommunity', 'communityD', '/community'],
];

export default function Tools() {
  const { t } = useStore();
  const { width, fontScale } = useWindowDimensions();
  const wide = fontScale > 1.25 || width < 330 ? '100%' : '48%'; // huge font: one tile per row
  return (
    <Screen tabs gap={14}>
      <Title>{t('tabTools')}</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {TOOLS.map(([icon, key, sub, href]) => (
          <Pressable key={key} accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => ({ width: wide, opacity: pressed ? 0.7 : 1 })}>
            <Navy style={{ minHeight: 138, borderRadius: 20, padding: 16, gap: 4, borderWidth: 1, borderColor: tone('rgba(170,190,240,0.18)'), overflow: 'hidden' }}>
              <View style={{ marginBottom: 8 }}><IconTile name={icon} size={40} silver={href === '/prompts' || href === '/apps'} /></View>
              <P bold>{t(key)}</P>
              <P dim small>{t(sub)}</P>
            </Navy>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
