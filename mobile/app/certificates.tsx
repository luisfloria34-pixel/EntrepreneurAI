import { router } from 'expo-router';
import { View } from 'react-native';
import { certHref, useCertName, useCerts } from '../src/certificate';
import { stepsToCert } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Mascot } from '../src/mascot';
import { C, Card, Icon, IconTile, P, Pressable, Screen, Title } from '../src/ui';

export default function Certificates() {
  const { t, lang, done, exams, model } = useStore();
  const certs = useCerts();
  const name = useCertName();
  const next = stepsToCert(model ?? 'L', done, exams);
  return (
    <Screen back>
      <Title size={32}>{t('certs')}</Title>
      {certs.length ? null : <Mascot size={170} />}
      {certs.map((c) => (
        <Pressable key={`${c.ch}${c.model}`} accessibilityRole="button" onPress={() => router.push(certHref(c))}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: C.soft }}>
            <IconTile name="crown" silver />
            <View style={{ flex: 1 }}><P bold>{name(c).topic}</P><P dim small>{name(c).chapter} · {c.score} / 10 · {new Date(`${c.day}T12:00:00`).toLocaleDateString(lang)}</P></View>
            <Icon name="next" size={18} color={C.sub} />
          </Card>
        </Pressable>
      ))}
      {next ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconTile name="lock" /><View style={{ flex: 1 }}><P bold>{name({ ch: next.ch, model: model ?? 'L' }).topic}</P><P dim small>{t(next.left > 1 ? 'certLeft' : 'certLeft1').replace('{n}', String(next.left))}</P></View>
        </Card>
      ) : null}
    </Screen>
  );
}
