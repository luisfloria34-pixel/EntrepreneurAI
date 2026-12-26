import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { running } from '../src/lib/logic';
import { DAILY, PREVIEW, usePlan, useTrial, type Plan } from '../src/lib/plan';
import { openStore, STORE_KEY } from '../src/lib/rc';
import { useStore } from '../src/lib/store';
import { Button, C, Card, goBack, Icon, IconTile, Logo, Navy, P, Pressable, Screen, Silver, tap, Text, Title } from '../src/ui';
import { tone } from '../src/look';

// shown until the store answers; the store price always wins
const LIST = { plus: { month: 12.99, year: 99.99, half: 49.99 }, pro: { month: 24.99, year: 199.99, half: 99.99 } };
const NAME = { plus: 'Plus', pro: 'Pro' };

export default function Paywall() {
  const { t, session, known, goal, lang, reward, set } = useStore();
  const open = usePlan();
  const trial = useTrial();
  const active = trial === null || trial === 'over' ? open : null; // the free days are not a subscription
  const [now, setNow] = useState(Date.now());
  const intro = useLocalSearchParams<{ intro?: string }>().intro === '1'; // shown by itself: skippable
  const [packs, setPacks] = useState<PurchasesPackage[]>([]);
  const [half, setHalf] = useState<PurchasesPackage[]>([]); // offering "reward": plus_yearly_reward, pro_yearly_reward
  const daily = lang === 'de' ? t('pwRowCoach') : t('pwRowCoach').toLowerCase(); // after a number
  const [msg, setMsg] = useState('');
  const [plan, setPlan] = useState<Plan>('pro');
  const [yearly, setYearly] = useState(true);

  useEffect(() => {
    if (PREVIEW || !STORE_KEY || !session) return;
    (async () => {
      await openStore(session.user.id);
      const all = await Purchases.getOfferings();
      setPacks(all.current?.availablePackages ?? []);
      setHalf(all.all.reward?.availablePackages ?? []);
    })().catch(() => setMsg(t('error')));
  }, [session?.user.id]);

  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 20000); return () => clearInterval(id); }, []);
  const halfPack = (p: Plan) => half.find((x) => x.product.identifier.toLowerCase().includes(p));
  // half price for a passed exam: yearly plans only, and only while it can really be bought
  const won = running(reward?.end, now) && active !== 'pro';
  const deal = (p: Plan, year: boolean) => won && year && (PREVIEW || !!halfPack(p));
  const minutes = won ? Math.max(1, Math.floor((Date.parse(reward!.end) - now) / 60000)) : 0;

  // store products are named e.g. plus_monthly, plus_yearly, pro_monthly, pro_yearly
  const pack = (p: Plan, year: boolean) => packs.find((x) =>
    x.packageType === (year ? 'ANNUAL' : 'MONTHLY') || x.identifier.toLowerCase().includes(year ? 'year' : 'month')
      ? x.product.identifier.toLowerCase().includes(p) : false);
  const money = (n: number) => new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(n);
  const full = (p: Plan, year: boolean) => pack(p, year)?.product.priceString ?? money(LIST[p][year ? 'year' : 'month']);
  const total = (p: Plan, year: boolean) => (deal(p, year) ? halfPack(p)?.product.priceString ?? money(LIST[p].half) : full(p, year));
  const perMonth = (p: Plan) => {
    const s = (deal(p, true) ? halfPack(p) : pack(p, true))?.product;
    return s ? new Intl.NumberFormat(lang, { style: 'currency', currency: s.currencyCode }).format(s.price / 12) : money(LIST[p][deal(p, true) ? 'half' : 'year'] / 12);
  };
  // Apple: the amount that is really charged must be the most prominent price
  const price = (p: Plan) => t(yearly ? 'pwBilled' : 'pwPerMonth').replace('{x}', total(p, yearly));
  const saving = (p: Plan) => {
    const y = deal(p, true) ? halfPack(p)?.product.price ?? LIST[p].half : pack(p, true)?.product.price ?? LIST[p].year;
    const m = pack(p, false)?.product.price ?? LIST[p].month;
    return Math.floor((1 - y / (m * 12)) * 100);
  };

  const off = (p: Plan) => Math.floor((1 - (halfPack(p)?.product.price ?? LIST[p].half) / (pack(p, true)?.product.price ?? LIST[p].year)) * 100);

  const chosen = deal(plan, yearly) ? halfPack(plan) : pack(plan, yearly);
  const done = (p: Plan) => router.replace(`/unlocked?plan=${p}`);
  const buy = async () => {
    if (PREVIEW) {
      set({ preview: plan });
      return done(plan);
    }
    if (!session) return router.push('/save');
    try { await Purchases.purchasePackage(chosen!); done(plan); } catch (e: any) { if (!e.userCancelled) setMsg(t('error')); }
  };
  const restore = () => Purchases.restorePurchases().then(goBack).catch(() => setMsg(t('error')));

  const legal = (doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ color: C.soft, textDecorationLine: 'underline' }}>{t(doc)}</Text>;
  const cell = (v: string, dim?: boolean) => <View style={{ flex: 0.8, alignItems: 'center' }}>{v === '✓' ? <Icon name="check" size={18} color={dim ? C.sub : C.text} /> : <P small center bold={!dim} dim={dim}>{v}</P>}</View>;
  const row = (label: string, a: string, b: string, c: string) => (
    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 40, borderTopWidth: label ? 0.5 : 0, borderTopColor: tone('rgba(170,190,240,0.2)') }}>
      <P small style={{ flex: 1.8 }}>{label}</P>{cell(a, true)}{cell(b)}{cell(c)}
    </View>
  );

  const card = (p: Plan) => {
    const on = p === plan;
    return (
      <Pressable key={p} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); setPlan(p); }}>
        <View style={{ borderRadius: 22, borderWidth: 2, borderColor: on ? '#E8EBF0' : tone('rgba(43,74,140,0.8)'), overflow: 'hidden', backgroundColor: tone('#070C1C') }}>
          <Navy style={{ padding: 16, gap: 10, opacity: on ? 1 : 0.75 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {on ? <Silver style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={17} color={C.ink} /></Silver>
                : <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.sub }} />}
              <Text style={{ color: C.text, fontSize: 21, fontWeight: '800' }}>{NAME[p]}</Text>
              {p === 'pro' ? <Silver style={{ borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: C.ink, fontSize: 11, fontWeight: '800' }}>{t('pwRec')}</Text></Silver> : null}
              <View style={{ flex: 1 }} />
              <View style={{ alignItems: 'flex-end' }}>
                {deal(p, yearly) ? <Text accessibilityLabel={`${t('dealBefore')} ${full(p, yearly)}`} style={{ color: C.sub, fontSize: 14, textDecorationLine: 'line-through' }}>{full(p, yearly)}</Text> : null}
                <Text style={{ color: C.text, fontSize: 21, fontWeight: '800' }}>{total(p, yearly)}</Text>
              </View>
            </View>
            <View style={{ gap: 2 }}>
              <P small style={{ color: C.soft }}>{t(p === 'pro' ? 'pwPro' : 'pwPlus')}{'\n'}{DAILY[p]} {daily}</P>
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
        {goal?.why !== undefined ? <P center style={{ color: C.soft }}>{t('pwWhy').replace('{w}', t(`why${goal.why}`))}</P> : null}
        <P center dim>{t('pwSub')}</P>
      </View>
      {active ? <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}><Icon name="check" color={C.soft} /><P bold>{t('pwActive').replace('{n}', NAME[active])}</P></Card> : null}

      {deal(plan, true) ? (
        <Silver style={{ borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={{ color: C.ink, fontSize: 30, fontWeight: '800' }}>−{off(plan)} %</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.ink, fontSize: 15, fontWeight: '800' }}>{t(reward!.kind === 'model' ? 'dealModel' : 'dealStart')}</Text>
            <Text style={{ color: C.ink, fontSize: 14, fontVariant: ['tabular-nums'] }}>{t('dealTime').replace('{h}', String(Math.floor(minutes / 60))).replace('{m}', String(minutes % 60))}</Text>
          </View>
        </Silver>
      ) : null}
      {typeof trial === 'number' ? <Card><P bold center>{t(trial > 1 ? 'trialLeft' : 'trialLast').replace('{n}', String(trial))}</P><P small dim center>{t('trialAfter')}</P></Card> : null}
      {trial === 'over' && !active && !deal(plan, true) ? <Card><P bold center>{t('trialOver')}</P><P small dim center>{t('trialOverSub')}</P></Card> : null}
      {!known && !active && !deal(plan, true) ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/save')}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderColor: C.soft }}>
            <IconTile name="gift" silver /><View style={{ flex: 1 }}><P bold>{t('trialT')}</P><P small dim>{t('trialGet')}</P></View><Icon name="next" size={18} />
          </Card>
        </Pressable>
      ) : null}

      <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderRadius: 16, borderWidth: 1, borderColor: C.navy, padding: 4, gap: 4 }}>
        {[true, false].map((y) => (
          <Pressable key={String(y)} accessibilityRole="tab" accessibilityState={{ selected: yearly === y }} onPress={() => { tap(); setYearly(y); }} style={{ flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center', backgroundColor: yearly === y ? C.navy : 'transparent' }}>
            <P small bold>{y ? `${t('yearlyL')} · −${saving(plan)} %` : t('monthlyL')}</P>
          </Pressable>
        ))}
      </View>
      {card('pro')}
      {card('plus')}

      <Card>
        {row('', t('pwFree'), 'Plus', 'Pro')}
        {row(t('pwRowCoach'), String(DAILY.free), String(DAILY.plus), String(DAILY.pro))}
        {row(t('pwRow1'), '✓', '✓', '✓')}
        {row(t('pwRow2'), '–', '✓', '✓')}
        {row(t('pwRow3'), '–', '–', '✓')}
      </Card>
      {active === plan ? null : <Button variant="link" title={`${t('pwInside')} ›`} onPress={() => router.push('/tour')} />}
      {!PREVIEW && session && !packs.length ? <P dim small center>{t('unavailable')}</P> : null}
      <P dim small>{deal(plan, yearly) ? `${t('dealStays')} ` : ''}{t('renews')}</P>
      {msg ? <P>{msg}</P> : null}
      {packs.length ? <Button variant="link" title={t('restore')} onPress={restore} /> : null}
      {PREVIEW && active ? <Button variant="link" title={t('pwBack')} onPress={() => set({ preview: 'free' })} /> : null}
      <P dim small center>{legal('terms')}  ·  {legal('privacy')}</P>
    </Screen>
  );
}
