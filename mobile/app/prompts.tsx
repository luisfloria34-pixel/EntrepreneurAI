// All prompt files in one place, own course first.
import { router } from 'expo-router';
import { View } from 'react-native';
import { courseInfo } from '../src/content';
import { PROMPT_IDS, promptFile, promptTitle } from '../src/content/prompts';
import { mayOpen, MODELS } from '../src/lib/logic';
import { usePlan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { C, Card, Icon, IconTile, P, Pressable, Screen, Title } from '../src/ui';

export default function Prompts() {
  const { t, lang, model } = useStore();
  const plan = usePlan();
  const own = model ?? 'L';
  return (
    <Screen back gap={10}>
      <Title>{t('promptsT')}</Title>
      <P dim small>{t('promptNote')}</P>
      {[own, ...MODELS.filter((m) => m !== own)].map((m) => {
        const open = mayOpen(plan, 2, m === own);
        return (
          <View key={m} style={{ gap: 10, marginTop: 10 }}>
            <P bold>{courseInfo(lang, m).name}</P>
            {PROMPT_IDS.filter((id) => Math.floor(id / 100) === MODELS.indexOf(m) + 1).map((id) => (
              <Pressable key={id} accessibilityRole="button" onPress={() => router.push(open ? `/prompt/${id}` : '/paywall')}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 }}>
                  <IconTile name={open ? 'doc' : 'lock'} silver={open} /><P bold style={{ flex: 1 }}>{promptTitle(promptFile(id, lang)!)}</P><Icon name="next" size={18} color={C.sub} />
                </Card>
              </Pressable>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}
