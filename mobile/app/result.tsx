import { router, useLocalSearchParams } from 'expo-router';
import { courseInfo } from '../src/content';
import { explainModel } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import weights from '../src/lib/weights.json';
import { Brand, Button, C, Card, P, Screen, Silver } from '../src/ui';
import { Text } from 'react-native';

export default function Result() {
  const { t, lang } = useStore();
  const { a = '' } = useLocalSearchParams<{ a: string }>();
  const answers = a.split('').map(Number);
  const { top, second, reasons } = explainModel(answers, weights);
  const c = courseInfo(lang, top);
  return (
    <Screen footer={<>
      <Button title={t('begin')} onPress={() => router.push(`/name?model=${top}`)} />
      <Button variant="link" title={t('again')} onPress={() => router.replace('/quiz')} />
    </>}>
      <Brand />
      <P dim small>{t('yourModel')}</P>
      <Silver style={{ borderRadius: 22, padding: 18, gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '800', color: C.ink }}>{c.name}</Text>
        <Text style={{ fontSize: 15, fontWeight: '600', color: C.ink }}>{c.short}</Text>
      </Silver>
      <Card>
        <P bold>{t('why')}</P>
        {reasons.map((k) => <P key={k} style={{ color: C.soft }}>✓ {t(k)}</P>)}
      </Card>
      <Card><P bold>{t('firstStep')}</P><P style={{ color: C.soft }}>{c.first}</P></Card>
      <Card><P bold>{t('honest')}</P><P style={{ color: C.soft }}>{c.risk}</P></Card>
      <P dim>{t('alsoFits')}: <Text style={{ color: C.text, fontWeight: '800' }}>{courseInfo(lang, second).name}</Text></P>
      {answers[7] === 0 ? <P small style={{ color: C.warn }}>{t('askParents')}</P> : null}
    </Screen>
  );
}
