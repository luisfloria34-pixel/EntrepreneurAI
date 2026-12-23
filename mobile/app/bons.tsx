import { useStore } from '../src/lib/store';
import { Card, P, Screen, Title } from '../src/ui';

export default function Bons() {
  const { t, done } = useStore();
  return (
    <Screen back>
      <Title size={32}>{t('myBons')}</Title>
      {done.length ? [...done].sort((a, b) => b - a).map((m) => (
        <Card key={m}><P dim small>NR. {String(m).padStart(3, '0')}</P><P bold>{t(`l${m}t`)}</P><P dim>+50 XP</P></Card>
      )) : <P dim>{t('noBons')}</P>}
    </Screen>
  );
}
