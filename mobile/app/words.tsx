import { useStore } from '../src/lib/store';
import { Card, P, Screen, Title } from '../src/ui';

export default function Words() {
  const { t } = useStore();
  return (
    <Screen back>
      <Title size={32}>{t('words')}</Title>
      {Array.from({ length: 18 }, (_, n) => n).map((n) => <Card key={n}><P bold>{t(`g${n}`)}</P><P dim>{t(`g${n}d`)}</P></Card>)}
    </Screen>
  );
}
