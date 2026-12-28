// The streak earns a real discount on the yearly plans.
import { router } from 'expo-router';
import { View } from 'react-native';
import { FlameCard, ShieldCard, useFlame } from '../src/flamecard';
import { TIERS } from '../src/lib/logic';
import { usePlan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { Mascot } from '../src/mascot';
import { Benefit, Button, C, Card, Flame, H, P, Screen, Title } from '../src/ui';

export default function Rewards() {
  const { t, known, exams, xp } = useStore();
  const { live, off } = useFlame();
  const plan = usePlan();
  return (
    <Screen back gap={14} footer={<>
      {plan === 'pro' ? null : <Button title={off ? t('dealSee') : t('flTrain')} onPress={() => router.push(off ? '/paywall' : '/training')} />}
      {known ? null : <Button variant="link" title={t('register')} onPress={() => router.push('/save')} />}
    </>}>
      <Mascot size={150} mood={off ? 'happy' : live ? 'calm' : 'worried'} lit={live > 0} />
      <Title size={32} center>{t('rewardsT')}</Title>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Flame color={live ? C.warn : C.sub} /><H size={22}>{live} {t('days')} · {xp} XP</H></View>
      <ShieldCard />
      {plan === 'pro' ? null : <FlameCard href={off ? '/paywall' : null} />}
      <Card style={{ gap: 14 }}>
        {TIERS.map((x) => <Benefit key={x.need} icon={live >= x.need && (!x.exam || exams['1']) ? 'check' : 'lock'} title={`−${x.off} %`} sub={t(`flRule${x.need}`)} />)}
      </Card>
      <P dim small>{t('flHow')}</P>
      <P dim small>{t('rewardNote')}</P>
    </Screen>
  );
}
