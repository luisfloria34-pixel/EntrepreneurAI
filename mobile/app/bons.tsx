import { router } from 'expo-router';
import { View } from 'react-native';
import { courseInfo, lesson } from '../src/content';
import { useStore } from '../src/lib/store';
import { C, Card, Icon, IconTile, P, Pressable, Screen, Title, type IconName } from '../src/ui';

export default function Bons() {
  const { t, lang, done, goal, earnings, model } = useStore();
  const item = (icon: IconName, key: string, small: string, title: string, sub: string, href: string) => (
    <Pressable key={key} accessibilityRole="button" onPress={() => router.push(href as never)}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><IconTile name={icon} /><View style={{ flex: 1 }}><P dim small>{small}</P><P bold>{title}</P><P dim small>{sub}</P></View><Icon name="next" size={18} color={C.sub} /></Card>
    </Pressable>
  );
  return (
    <Screen back>
      <Title size={32}>{t('myBons')}</Title>
      {goal ? item('target', 'goal', t('bonGoal'), goal.text, t('shareBon'), '/bon?kind=goal') : null}
      {model ? item('store', 'model', t('bonModel'), courseInfo(lang, model).name, t('shareBon'), `/bon?kind=model&id=${model}`) : null}
      {earnings.length ? item('coins', 'earn', t('bonEarn'), t('earnings'), t('shareBon'), '/bon?kind=earn') : null}
      {done.map((id, n) => item('receipt', String(id), `NR. ${String(n + 1).padStart(3, '0')}`, lesson(lang, id, t)?.title ?? '', '+50 XP', `/bon?id=${id}`)).reverse()}
      {done.length ? null : <P dim>{t('noBons')}</P>}
    </Screen>
  );
}
