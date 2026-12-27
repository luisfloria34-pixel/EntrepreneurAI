import { router } from 'expo-router';
import { View } from 'react-native';
import { cases, FREE_CASES } from '../src/content/cases';
import { usePlan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { C, Card, Icon, IconTile, P, Pressable, Screen, Title } from '../src/ui';

export default function Cases() {
  const { t, lang, cases: solved } = useStore();
  const plan = usePlan();
  return (
    <Screen back>
      <Title size={32}>{t('caseT')}</Title>
      <P dim>{t('caseD')}</P>
      {cases(lang).map((c, i) => {
        const locked = i >= FREE_CASES && plan === null;
        return (
          <Pressable key={i} accessibilityRole="button" onPress={() => router.push(locked ? '/paywall' : `/case/${i}`)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, opacity: locked ? 0.65 : 1 }}>
              <IconTile name={locked ? 'lock' : solved[i] ? 'check' : 'bulb'} silver={!!solved[i]} />
              <View style={{ flex: 1 }}><P bold>{c.title}</P><P dim small>{solved[i] ? c.rule : c.ask}</P></View><Icon name="next" size={18} color={C.sub} />
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
