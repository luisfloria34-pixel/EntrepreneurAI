import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useStore } from '../src/lib/store';
import weights from '../src/lib/weights.json';
import { Brand, Button, goBack, H, Option, P, Screen, Segments } from '../src/ui';

export default function Quiz() {
  const { t } = useStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const i = Math.min(answers.length, weights.length - 1);
  const pick = (j: number) => {
    const next = [...answers.slice(0, i), j];
    if (next.length < weights.length) return setAnswers(next);
    router.replace(`/result?a=${next.join('')}`);
  };
  return (
    <Screen footer={<Button variant="link" title={t('back')} onPress={() => (i ? setAnswers(answers.slice(0, -1)) : goBack())} />}>
      <Brand />
      <Segments count={weights.length} filled={i + 1} />
      <P dim small>{t('question')} {i + 1} {t('of')} {weights.length}</P>
      <H>{t(`q${i}`)}</H>
      <P dim>{t(`q${i}h`)}</P>
      <View style={{ gap: 12 }}>
        {weights[i].map((_, j) => <Option key={`${i}-${j}`} title={t(`q${i}a${j}`)} onPress={() => pick(j)} />)}
      </View>
    </Screen>
  );
}
