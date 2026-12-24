import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LANGS, useStore, type Lang } from '../src/lib/store';
import weights from '../src/lib/weights.json';
import { Brand, Button, goBack, H, Option, P, Screen, Segments } from '../src/ui';

const NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' };
const HEARD = ['friends', 'social', 'web', 'store', 'other'];
const TOTAL = weights.length + 2; // the last two: language and how people found us

export default function Quiz() {
  const { t, lang, set } = useStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const i = Math.min(answers.length, TOTAL - 1);
  const pick = (j: number) => {
    const next = [...answers.slice(0, i), j];
    if (next.length < TOTAL) return setAnswers(next);
    router.replace(`/result?a=${next.slice(0, weights.length).join('')}`);
  };
  const options = i === weights.length
    ? (Object.keys(LANGS) as Lang[]).map((l) => ({ title: NAMES[l], on: l === lang, press: () => { set({ lang: l }); pick(0); } }))
    : i > weights.length
      ? HEARD.map((h, j) => ({ title: t(`q9a${j}`), on: false, press: () => { set({ heard: h }); pick(j); } }))
      : weights[i].map((_, j) => ({ title: t(`q${i}a${j}`), on: false, press: () => pick(j) }));
  return (
    <Screen footer={<Button variant="link" title={t('back')} onPress={() => (i ? setAnswers(answers.slice(0, -1)) : goBack())} />}>
      <Brand />
      <Segments count={TOTAL} filled={i + 1} />
      <P dim small>{t('question')} {i + 1} {t('of')} {TOTAL}</P>
      <H>{t(`q${i}`)}</H>
      <P dim>{t(`q${i}h`)}</P>
      <View style={{ gap: 12 }}>
        {options.map((o, j) => <Option key={`${i}-${j}`} title={o.title} on={o.on} onPress={o.press} />)}
      </View>
    </Screen>
  );
}
