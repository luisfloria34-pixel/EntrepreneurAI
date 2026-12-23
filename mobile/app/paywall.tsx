import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Text } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { useStore } from '../src/lib/store';
import { Button, C, Card, H, Option, P, Screen } from '../src/ui';

const KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY;

export default function Paywall() {
  const { t, session } = useStore();
  const [packs, setPacks] = useState<PurchasesPackage[]>([]);
  const [msg, setMsg] = useState('');
  const [pick, setPick] = useState(0);

  useEffect(() => {
    if (!KEY || !session) return;
    (async () => {
      if (await Purchases.isConfigured()) await Purchases.logIn(session.user.id);
      else Purchases.configure({ apiKey: KEY, appUserID: session.user.id });
      setPacks((await Purchases.getOfferings()).current?.availablePackages ?? []);
    })().catch(() => setMsg(t('error')));
  }, [session?.user.id]);

  const buy = (p: PurchasesPackage) => Purchases.purchasePackage(p).then(() => router.back()).catch((e) => { if (!e.userCancelled) setMsg(t('error')); });

  const legal = (doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ color: C.soft, textDecorationLine: 'underline' }}>{t(doc)}</Text>;
  return (
    <Screen back footer={<>
      {!session ? <Button title={t('register')} onPress={() => router.push('/save')} />
        : <Button title={t('subscribe')} disabled={!packs[pick]} onPress={() => buy(packs[pick])} />}
      {packs.length ? <Button variant="link" title={t('restore')} onPress={() => Purchases.restorePurchases().then(() => router.back()).catch(() => setMsg(t('error')))} /> : null}
      <P dim small center>{legal('terms')}  ·  {legal('privacy')}</P>
    </>}>
      <H size={30}>EntrepreneurAI Plus · Pro</H>
      <Card><P>✓ Plus: {t('plusFeat')}</P><P>✓ Pro: {t('proFeat')}</P><P>✓ {t('allLearn')}</P></Card>
      {/* price always comes from the store */}
      {packs.map((p, n) => (
        <Option key={p.identifier} on={n === pick} title={`${p.product.title} · ${p.product.priceString} ${p.packageType === 'ANNUAL' ? t('yearly') : t('monthly')}`} onPress={() => setPick(n)} />
      ))}
      {session && !packs.length ? <P dim>{t('unavailable')}</P> : null}
      <P dim small>{t('renews')}</P>
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
}
