import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { useStore } from '../src/lib/store';
import { Button, Card, H, P, Screen } from '../src/ui';

const KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY;

export default function Paywall() {
  const { t, session } = useStore();
  const [packs, setPacks] = useState<PurchasesPackage[]>([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!KEY || !session) return;
    (async () => {
      if (await Purchases.isConfigured()) await Purchases.logIn(session.user.id);
      else Purchases.configure({ apiKey: KEY, appUserID: session.user.id });
      setPacks((await Purchases.getOfferings()).current?.availablePackages ?? []);
    })().catch(() => setMsg(t('error')));
  }, [session?.user.id]);

  const buy = (p: PurchasesPackage) => Purchases.purchasePackage(p).then(() => router.back()).catch((e) => { if (!e.userCancelled) setMsg(t('error')); });

  return (
    <Screen footer={<Button ghost title={t('back')} onPress={() => router.back()} />}>
      <H>Plus · Pro</H>
      <Card><P>Plus: {t('plusFeat')}</P><P>Pro: {t('proFeat')}</P></Card>
      {!session ? <Button title={t('register')} onPress={() => router.push('/save')} /> : null}
      {packs.map((p) => (
        // price always comes from the store
        <Button key={p.identifier} title={`${p.product.title} · ${p.product.priceString} ${p.packageType === 'ANNUAL' ? t('yearly') : t('monthly')}`} onPress={() => buy(p)} />
      ))}
      {session && !packs.length ? <P dim>{t('unavailable')}</P> : null}
      {packs.length ? <Button ghost title={t('restore')} onPress={() => Purchases.restorePurchases().then(() => router.back()).catch(() => setMsg(t('error')))} /> : null}
      <P dim>{t('renews')}</P>
      <Button ghost title={t('terms')} onPress={() => router.push('/legal?doc=terms')} />
      <Button ghost title={t('privacy')} onPress={() => router.push('/legal?doc=privacy')} />
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
}
