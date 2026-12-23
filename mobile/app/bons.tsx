import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { courseInfo, lesson } from '../src/content';
import { useStore } from '../src/lib/store';
import { Card, P, Screen, Title } from '../src/ui';

export default function Bons() {
  const { t, lang, done, goal, earnings, model } = useStore();
  const item = (key: string, small: string, title: string, sub: string, href: string) => (
    <Pressable key={key} accessibilityRole="button" onPress={() => router.push(href as never)}>
      <Card><P dim small>{small}</P><P bold>{title}</P><P dim>{sub} ›</P></Card>
    </Pressable>
  );
  return (
    <Screen back>
      <Title size={32}>{t('myBons')}</Title>
      {goal ? item('goal', t('bonGoal'), goal.text, t('shareBon'), '/bon?kind=goal') : null}
      {model ? item('model', t('bonModel'), courseInfo(lang, model).name, t('shareBon'), `/bon?kind=model&id=${model}`) : null}
      {earnings.length ? item('earn', t('bonEarn'), t('earnings'), t('shareBon'), '/bon?kind=earn') : null}
      {done.map((id, n) => item(String(id), `NR. ${String(n + 1).padStart(3, '0')}`, lesson(lang, id, t)?.title ?? '', '+50 XP', `/bon?id=${id}`)).reverse()}
      {done.length ? null : <P dim>{t('noBons')}</P>}
    </Screen>
  );
}
