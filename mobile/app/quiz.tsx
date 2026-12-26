import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LANGS, useStore, type Lang } from '../src/lib/store';
import weights from '../src/lib/weights.json';
import { Brand, Button, goBack, Option, P, Rise, Screen, Segments, Title, type IconName } from '../src/ui';

const NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' };
const HEARD = ['friends', 'social', 'web', 'store', 'other'];
const HEARD_ICONS: IconName[] = ['users', 'phone', 'globe', 'store', 'chat'];
const ICONS: IconName[][] = [
  ['hand', 'phone', 'talk', 'coins'], ['home', 'phone', 'camera', 'book'], ['clock', 'clock', 'clock'], ['coins', 'coins', 'coins'],
  ['talk', 'chat', 'lock'], ['camera', 'hand', 'lock'], ['bolt', 'plan', 'clock'], ['user', 'user'],
];
const TOTAL = weights.length + 2; // the easiest question comes first (language), the last one asks how people found us

export default function Quiz() {
  const { t, lang, set } = useStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const i = Math.min(answers.length, TOTAL - 1);
  const pick = (j: number) => {
    const next = [...answers.slice(0, i), j];
    if (next.length < TOTAL) return setAnswers(next);
    router.replace(`/result?a=${next.slice(1, weights.length + 1).join('')}`);
  };
  const q = i - 1; // question about the user
  const key = i === 0 ? 'q8' : q < weights.length ? `q${q}` : 'q9';
  const options = i === 0
    ? (Object.keys(LANGS) as Lang[]).map((l) => ({ title: NAMES[l], icon: 'globe' as IconName, on: l === lang, press: () => { set({ lang: l }); pick(0); } }))
    : q >= weights.length
      ? HEARD.map((h, j) => ({ title: t(`q9a${j}`), icon: HEARD_ICONS[j], on: false, press: () => { set({ heard: h }); pick(j); } }))
      : weights[q].map((_, j) => ({ title: t(`q${q}a${j}`), icon: ICONS[q]?.[j], on: false, press: () => pick(j) }));
  return (
    <Screen page={i} footer={<Button variant="link" title={t('back')} onPress={() => (i ? setAnswers(answers.slice(0, -1)) : goBack())} />}>
      <Brand />
      <Segments count={TOTAL} filled={i + 1} />
      <P dim small>{t('question')} {i + 1} {t('of')} {TOTAL}</P>
      <Title size={34}>{t(key)}</Title>
      <P dim>{t(`${key}h`)}</P>
      <View style={{ gap: 12 }}>
        {options.map((o, j) => <Rise key={`${i}-${j}`} delay={j * 50}><Option title={o.title} icon={o.icon} on={o.on} onPress={o.press} /></Rise>)}
      </View>
    </Screen>
  );
}
