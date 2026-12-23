import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { matchModel } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import weights from '../src/lib/weights.json';
import { Button, C, H, Option, Screen } from '../src/ui';

export default function Quiz() {
  const { t, set } = useStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const i = Math.min(answers.length, weights.length - 1);
  const pick = (j: number) => {
    const next = [...answers.slice(0, i), j];
    if (next.length < weights.length) return setAnswers(next);
    router.replace(`/result?model=${matchModel(next, weights)}`);
  };
  return (
    <Screen footer={<Button ghost title={t('back')} onPress={() => (i ? setAnswers(answers.slice(0, -1)) : router.back())} />}>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {weights.map((_, n) => <View key={n} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: n <= i ? '#C8CED8' : C.navy }} />)}
      </View>
      <H>{t(`q${i}`)}</H>
      {weights[i].map((_, j) => <Option key={`${i}-${j}`} title={t(`q${i}a${j}`)} onPress={() => pick(j)} />)}
    </Screen>
  );
}
