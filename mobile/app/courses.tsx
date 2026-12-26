import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { courseInfo } from '../src/content';
import { LINKS } from '../src/content/links';
import { doneInCourse, MISSIONS, MODELS, type Model } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, C, Card, P, Pressable, Screen, Segments, Title } from '../src/ui';

export default function Courses() {
  const { t, lang, model, done, set } = useStore();
  const [open, setOpen] = useState<Model | null>(model);
  return (
    <Screen back>
      <Title size={32}>{t('courses')}</Title>
      {MODELS.map((m) => {
        const c = courseInfo(lang, m);
        const n = doneInCourse(m, done);
        return (
          <Card key={m} style={m === model ? { borderColor: C.soft } : undefined}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === m }} onPress={() => setOpen(open === m ? null : m)} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <P bold style={{ flex: 1 }}>{c.name}</P>
                {m === model ? <P small bold style={{ color: C.warn }}>{t('activeCourse')}</P> : null}
              </View>
              <P dim small>{c.short}</P>
              <Segments count={MISSIONS} filled={n} height={6} silver />
              <P dim small>{t('progressOf').replace('{a}', String(n)).replace('{b}', String(MISSIONS))}</P>
            </Pressable>
            {open === m ? (
              <View style={{ gap: 8 }}>
                {([['firstStep', c.first], ['tipPrice', c.price], ['tipCustomer', c.customers], ['tipLegal', c.legal], ['honest', c.risk]] as const).map(([k, v]) => (
                  <View key={k}><P small bold>{t(k)}</P><P small style={{ color: C.soft }}>{v}</P></View>
                ))}
                <P small bold>{t('more')}</P>
                {LINKS[m].map(([title, url]) => (
                  <Pressable key={url} accessibilityRole="link" onPress={() => openBrowserAsync(url).catch(() => {})} style={{ minHeight: 44, justifyContent: 'center' }}><P small style={{ textDecorationLine: 'underline' }}>{title} ›</P></Pressable>
                ))}
                <P dim small>{t('moreNote')}</P>
                <Button title={t('chooseCourse')} onPress={() => { set({ model: m }); router.dismissTo('/(tabs)'); }} />
                <Button variant="link" title={t('shareBon')} onPress={() => router.push(`/bon?kind=model&id=${m}`)} />
              </View>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}
