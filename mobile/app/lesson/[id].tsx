import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image } from 'react-native';
import { MISSIONS } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { supabase } from '../../src/lib/supabase';
import { Button, Card, H, P, Screen } from '../../src/ui';

export default function Lesson() {
  const { t, complete, session, done } = useStore();
  const n = Math.min(MISSIONS, Math.max(1, Number(useLocalSearchParams<{ id: string }>().id) || 1));
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const pick = async () => {
    // system photo picker: no library permission needed
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (!r.canceled) setPhoto(r.assets[0]);
  };
  const finish = async () => {
    setBusy(true); setError(false);
    try {
      let path: string | undefined;
      if (supabase && session && photo) {
        const type = photo.mimeType ?? 'image/jpeg';
        path = `${session.user.id}/${n}-${Date.now()}.${type.split('/')[1]}`;
        const data = await (await fetch(photo.uri)).arrayBuffer();
        const { error: up } = await supabase.storage.from('proofs').upload(path, data, { contentType: type });
        if (up) throw up;
      }
      const first = done.length === 0;
      await complete(n, path);
      if (first && !session) router.replace('/save'); else router.back();
    } catch { setError(true); } finally { setBusy(false); }
  };

  return (
    <Screen footer={<>
      <Button ghost title={t('pickPhoto')} onPress={pick} />
      <Button title={t('done')} disabled={!photo || busy} onPress={finish} />
      <Button ghost title={t('back')} onPress={() => router.back()} />
    </>}>
      <H>{t(`l${n}t`)}</H>
      <Card><P dim>{t('learn')}</P><P>{t(`l${n}l`)}</P></Card>
      <Card><P dim>{t('remember')}</P><P>{t(`l${n}r`)}</P></Card>
      <Card><P dim>{t('yourTask')}</P><P>{t(`l${n}k`)}</P></Card>
      <P dim>{t('proofHint')}</P>
      {photo ? <Image source={{ uri: photo.uri }} style={{ height: 200, borderRadius: 18 }} /> : null}
      {error ? <P>{t('error')}</P> : null}
    </Screen>
  );
}
