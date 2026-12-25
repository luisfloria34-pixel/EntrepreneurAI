import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { DAILY, PREVIEW, usePlan, type Plan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, C, Card, goBack, Icon, Logo, Navy, P, Screen, Silver, tap, Title } from '../src/ui';

const KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY;

// shown until the store answers; the store price always wins
const LIST = { plus: { month: 8.99, year: 70 }, pro: { month: 15.99, year: 134.99 } };
const NAME = { plus: 'Plus', pro: 'Pro' };

export default function Paywall() {
  const { t, session, goal, lang, set } = useStore();
  const active = usePlan();
  const intro = useLocalSearchParams<{ intro?: string }>().intro === '1'; // shown by itself: skippable
  const [packs, setPacks] = useState<PurchasesPackage[]>([]);
  const [msg, setMsg] = useState('');
  const [plan, setPlan] = useState<Plan>('pro');
  const [yearly, setYearly] = useState(true);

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
  const done = (p: Plan) => router.replace(`/unlocked?plan=${p}`);
  const buy = async () => {
    if (PREVIEW) {
      set({ preview: plan });
      // accounts on the tester list also get the server side of Pro (100 coach questions)
      if (plan === 'pro' && session) supabase?.rpc('claim_test_pro').then(() => {}, () => {});
      return done(plan);
    }
    if (!session) return router.push('/save');
    try { await Purchases.purchasePackage(chosen!); done(plan); } catch (e: any) { if (!e.userCancelled) setMsg(t('error')); }
  };
  const restore = () => Purchases.restorePurchases().then(goBack).catch(() => setMsg(t('error')));

  const legal = (doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ color: C.soft, textDecorationLine: 'underline' }}>{t(doc)}</Text>;
  const cell = (v: string, dim?: boolean) => <View style={{ flex: 0.8, alignItems: 'center' }}>{v === '✓' ? <Icon name="check" size={18} color={dim ? C.sub : C.text} /> : <P small center bold={!dim} dim={dim}>{v}</P>}</View>;
  const row = (label: string, a: string, b: string, c: string) => (
    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 40, borderTopWidth: label ? 0.5 : 0, borderTopColor: 'rgba(170,190,240,0.2)' }}>
      <P small style={{ flex: 1.8 }}>{label}</P>{cell(a, true)}{cell(b)}{cell(c)}
    </View>
  );

  const card = (p: Plan) => {
    const on = p === plan;
    return (
      <Pressable key={p} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); setPlan(p); }}>
        <View style={{ borderRadius: 22, borderWidth: 2, borderColor: on ? '#E8EBF0' : 'rgba(43,74,140,0.8)', overflow: 'hidden', backgroundColor: '#070C1C' }}>
          <Navy style={{ padding: 16, gap: 10, opacity: on ? 1 : 0.75 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {on ? <Silver style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={17} color={C.ink} /></Silver>
                : <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.sub }} />}
              <Text style={{ color: C.text, fontSize: 21, fontWeight: '800' }}>{NAME[p]}</Text>
              {p === 'pro' ? <Silver style={{ borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: C.ink, fontSize: 11, fontWeight: '800' }}>{t('pwRec')}</Text></Silver> : null}
              <View style={{ flex: 1 }} />
              <Text style={{ color: C.text, fontSize: 21, fontWeight: '800' }}>{total(p, yearly)}</Text>
            </View>
            <View style={{ gap: 2 }}>
              <P small style={{ color: C.soft }}>{DAILY[p]} {t('pwRowCoach')}</P>
              <P small dim>{t(yearly ? 'yearly' : 'monthly')}{yearly ? ` (≈ ${t('pwPerMonth').replace('{x}', perMonth(p))})` : ''}</P>
            </View>
          </Navy>
        </View>
      </Pressable>
    );
  };

  return (
    <Screen back={!intro} gap={12} right={intro ? <Pressable accessibilityRole="button" onPress={goBack} hitSlop={12} style={{ padding: 10 }}><P bold dim>{t('pwLater')}</P></Pressable> : undefined} footer={<>
      {active === plan ? <Button title={t('pwInside')} onPress={() => router.push('/tour')} />
        : <Button title={t('pwCta').replace('{n}', NAME[plan]).replace('{x}', price(plan))} disabled={!PREVIEW && !!session && !chosen} onPress={buy} />}
      <P dim small center>{t(PREVIEW ? 'pwPreview' : 'pwHint')}</P>
    </>}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Logo size={44} />
        <Title size={32} center>{t('pwTitle')}</Title>
        {goal?.text ? <P center bold>{t('pwGoal').replace('{g}', goal.text)}</P> : null}
        <P center dim>{t('pwSub')}</P>
      </View>
      {active ? <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}><Icon name="check" color={C.soft} /><P bold>{t('pwActive').replace('{n}', NAME[active])}</P></Card> : null}

      <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderRadius: 16, borderWidth: 1, borderColor: C.navy, padding: 4, gap: 4 }}>
        {[true, false].map((y) => (
          <Pressable key={String(y)} accessibilityRole="tab" accessibilityState={{ selected: yearly === y }} onPress={() => { tap(); setYearly(y); }} style={{ flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center', backgroundColor: yearly === y ? C.navy : 'transparent' }}>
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
      {active === plan ? null : <Button variant="link" title={`${t('pwInside')} ›`} onPress={() => router.push('/tour')} />}
      {!PREVIEW && session && !packs.length ? <P dim small center>{t('unavailable')}</P> : null}
      <P dim small>{t('renews')}</P>
      {msg ? <P>{msg}</P> : null}
      {packs.length ? <Button variant="link" title={t('restore')} onPress={restore} /> : null}
      {PREVIEW && active ? <Button variant="link" title={t('pwBack')} onPress={() => set({ preview: 'free' })} /> : null}
      <P dim small center>{legal('terms')}  ·  {legal('privacy')}</P>
    </Screen>
  );
}
