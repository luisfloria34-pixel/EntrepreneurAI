import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Certificate, useCertName, useCerts, useShareCert } from '../src/certificate';
import { examKey } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, Input, P, Screen } from '../src/ui';

export default function CertificateScreen() {
  const { t, name, set } = useStore();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const certs = useCerts();
  const data = certs.find((c) => examKey(c.model, c.ch) === id) ?? certs[0];
  const [mine, setMine] = useState(name);
  const [ask, setAsk] = useState(!name); // the name is asked for once, it belongs on the certificate
  const about = useCertName();
  const label = data ? about(data) : { chapter: '', topic: '' };
  const { ref, share } = useShareCert(`EntrepreneurAI · ${t('certT')}\n${name}\n${label.chapter}: ${label.topic}`);
  if (!data) return <Redirect href="/certificates" />;
  return (
    <Screen sheet back footer={ask
      ? <Button title={t('certName')} disabled={!mine.trim()} onPress={() => { set({ name: mine.trim() }); setAsk(false); }} />
      : <><Button title={t('certShare')} onPress={share} /><Button variant="link" title={t('certRename')} onPress={() => setAsk(true)} /></>}>
      {ask ? <Input value={mine} onChangeText={setMine} maxLength={30} autoFocus autoComplete="name" placeholder={t('certYour')} accessibilityLabel={t('certYour')} /> : null}
      <Certificate ref={ref} data={data} name={(ask ? mine : name).trim()} />
      <P dim small center>{t('certNote')}</P>
    </Screen>
  );
}
