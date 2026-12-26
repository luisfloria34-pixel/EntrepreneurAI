// Second half of the goal: the reason behind it. One tap, then the app goes on.
import { router } from 'expo-router';
import { View } from 'react-native';
import { CoachBubble } from '../src/coach';
import { useStore } from '../src/lib/store';
import { Button, Option, Rise, Screen, Title, type IconName } from '../src/ui';

export const WHY = 5;
const ICONS: IconName[] = ['exit', 'users', 'bolt', 'coins', 'bulb'];

export default function Why() {
  const { t, goal, set } = useStore();
  const next = () => router.push('/look?first=1');
  return (
    <Screen back footer={<Button variant="link" title={t('skip')} onPress={next} />}>
      <Title size={34}>{t('whyT')}</Title>
      <CoachBubble text={t('whySub').replace('{g}', goal?.text ?? '')} />
      <View style={{ gap: 12, marginTop: 6 }}>
        {Array.from({ length: WHY }, (_, n) => (
          <Rise key={n} delay={n * 50}><Option title={t(`why${n}`)} icon={ICONS[n]} on={goal?.why === n} onPress={() => { if (goal) set({ goal: { ...goal, why: n } }); next(); }} /></Rise>
        ))}
      </View>
    </Screen>
  );
}
