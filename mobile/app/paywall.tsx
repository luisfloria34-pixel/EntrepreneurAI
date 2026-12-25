import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { activePlan, type Plan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, C, Card, goBack, Logo, Navy, P, Screen, Silver, Title } from '../src/ui';

const KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY;

// shown until the store answers; the store price always wins
const LIST = { plus: { month: 8.99, year: 70 }, pro: { month: 15.99, year: 134.99 } };
const NAME = { plus: 'Plus', pro: 'Pro' };
const DAILY = { free: 3, plus: 30, pro: 100 }; // same numbers as use_coach() in the database

export default function Paywall() {
  const { t, session, goal, lang } = useStore();
  const intro = useLocalSearchParams<{ intro?: string }>().intro === '1'; // shown by itself: skippable
  const [packs, setPacks] = useState<PurchasesPackage[]>([]);
  const [msg, setMsg] = useState('');
  const [plan, setPlan] = useState<Plan>('pro');
  const [yearly, setYearly] = useState(true);
  const [active, setActive] = useState<Plan | null>(null);
  const [tester, setTester] = useState(false);

  const load = async () => {
    if (!supabase || !session) return;
    setActive(await activePlan());
    setTester((await supabase.rpc('can_test_pro')).data === true);
  };
  useEffect(() => { load().catch(() => {}); }, [session?.user.id]);

  useEffect(() => {
    if (!KEY || !session) return;
    (async () => {
      if (await Purchases.isConfigured()) await Purchases.logIn(session.user.id);
      else Purchases.configure({ apiKey: KEY, appUserID: session.user.id });
      setPacks((await Purchases.getOfferings()).current?.availablePackages ?? []);
    })().catch(() => setMsg(t('error')));
  }, [session?.user.id]);

  // store products are named e.g. plus_monthly, plus_yearly, pro_monthly, pro_yearly
  const pack = (p: Plan, year: boolean) => packs.find((x) =>
    x.packageType === (year ? 'ANNUAL' : 'MONTHLY') || x.identifier.toLowerCase().includes(year ? 'year' : 'month')
      ? x.product.identifier.toLowerCase().includes(p) : false);
  const money = (n: number) => new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(n);
  const total = (p: Plan, year: boolean) => pack(p, year)?.product.priceString ?? money(LIST[p][year ? 'year' : 'month']);
  const perMonth = (p: Plan) => {
    const s = pack(p, true)?.product;
    return s ? new Intl.NumberFormat(lang, { style: 'currency', currency: s.currencyCode }).format(s.price / 12) : money(LIST[p].year / 12);
  };
  // Apple: the amount that is really charged must be the most prominent price
  const price = (p: Plan) => t(yearly ? 'pwBilled' : 'pwPerMonth').replace('{x}', total(p, yearly));
  const saving = (p: Plan) => {
    const y = pack(p, true)?.product.price ?? LIST[p].year;
    const m = pack(p, false)?.product.price ?? LIST[p].month;
    return Math.floor((1 - y / (m * 12)) * 100);
  };

  const chosen = pack(plan, yearly);
  const done = () => load().then(() => router.back());
  const buy = (p: PurchasesPackage) => Purchases.purchasePackage(p).then(done).catch((e) => { if (!e.userCancelled) setMsg(t('error')); });
  const testPro = async () => {
    const { data, error } = await supabase!.rpc('claim_test_pro');
    if (error || data !== true) setMsg(t('error'));
    else await load();
  };

  const legal = (doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ color: C.soft, textDecorationLine: 'underline' }}>{t(doc)}</Text>;
  const row = (label: string, a: string, b: string, c: string) => (
    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 7 }}>
      <P small style={{ flex: 1.7 }}>{label}</P>
      <P small center dim style={{ flex: 0.8 }}>{a}</P>
      <P small center style={{ flex: 0.8 }}>{b}</P>
      <P small center bold style={{ flex: 0.8 }}>{c}</P>
    </View>
  );

  const card = (p: Plan) => {
    const on = p === plan;
    return (
      <Pressable key={p} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setPlan(p)}>
        <View style={{ borderRadius: 20, borderWidth: 2, borderColor: on ? C.soft : C.navy, overflow: 'hidden' }}>
          <Navy style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? C.text : C.sub, alignItems: 'center', justifyContent: 'center' }}>
              {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.text }} /> : null}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <P bold>{NAME[p]}</P>
                {p === 'pro' ? <Silver style={{ borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: C.ink, fontSize: 11, fontWeight: '800' }}>{t('pwRec')}</Text></Silver> : null}
              </View>
              <P small dim>{DAILY[p]} {t('pwRowCoach')}</P>
              {yearly ? <P small dim>≈ {t('pwPerMonth').replace('{x}', perMonth(p))} · {t('pwSave').replace('{p}', String(saving(p)))}</P> : null}
            </View>
            <P bold>{price(p)}</P>
          </Navy>
        </View>
      </Pressable>
    );
  };

  return (
    <Screen back={!intro} gap={12} right={intro ? <Pressable accessibilityRole="button" onPress={goBack} hitSlop={12} style={{ padding: 10 }}><P bold dim>{t('pwLater')}</P></Pressable> : undefined} footer={<>
      {!session ? <Button title={t('register')} onPress={() => router.push('/save')} />
        : <Button title={t('pwCta').replace('{n}', NAME[plan]).replace('{x}', price(plan))} disabled={!chosen} onPress={() => buy(chosen!)} />}
      {tester && active !== 'pro' ? <Button variant="ghost" title={t('pwTest')} onPress={() => { testPro().catch(() => setMsg(t('error'))); }} /> : null}
      <P dim small center>{t('pwHint')}</P>
      {packs.length ? <Button variant="link" title={t('restore')} onPress={() => Purchases.restorePurchases().then(done).catch(() => setMsg(t('error')))} /> : null}
      <P dim small center>{legal('terms')}  ·  {legal('privacy')}</P>
    </>}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Logo size={44} />
        <Title size={32} center>{t('pwTitle')}</Title>
        {goal?.text ? <P center bold>{t('pwGoal').replace('{g}', goal.text)}</P> : null}
        <P center dim>{t('pwSub')}</P>
      </View>
      {active ? <Card><P center bold>✓ {t('pwActive').replace('{n}', NAME[active])}</P></Card> : null}

      <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderRadius: 16, borderWidth: 1, borderColor: C.navy, padding: 4, gap: 4 }}>
        {[true, false].map((y) => (
          <Pressable key={String(y)} accessibilityRole="tab" accessibilityState={{ selected: yearly === y }} onPress={() => setYearly(y)} style={{ flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center', backgroundColor: yearly === y ? C.navy : 'transparent' }}>
            <P small bold>{y ? `${t('yearlyL')} · ${t('pwSave').replace('{p}', String(saving(plan)))}` : t('monthlyL')}</P>
          </Pressable>
        ))}
      </View>
      {card('pro')}
      {card('plus')}

      <Card>
        {row('', t('pwFree'), 'Plus', 'Pro')}
        {row(t('pwRowCoach'), String(DAILY.free), String(DAILY.plus), String(DAILY.pro))}
        {row(t('pwRowLearn'), '✓', '✓', '✓')}
        {row(t('pwRowVideo'), '✓', '✓', '✓')}
      </Card>
      {session && !packs.length ? <P dim small center>{t('unavailable')}</P> : null}
      <P dim small>{t('renews')}</P>
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
}
