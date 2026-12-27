import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useAdvice } from '../src/advice';
import { CoachBubble } from '../src/coach';
import { money } from '../src/goalcard';
import { bizStats, parseAmount, type Biz } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { Button, C, goBack, Input, P, Screen, Silver, Text, Title } from '../src/ui';

const FIELDS = [['price', 'nPrice'], ['cost', 'nCost'], ['sales', 'nSales'], ['hours', 'nHours'], ['fixed', 'nFixed'], ['ads', 'nAds'], ['buys', 'nBuys']] as const;

export default function Numbers() {
  const { t, lang, biz, coachName, set } = useStore();
  const show = (n: number) => (n ? n.toLocaleString(lang, { maximumFractionDigits: 2, useGrouping: false }) : '');
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(([k]) => [k, biz ? show(biz[k]) : k === 'buys' ? '1' : ''])));
  const draft = Object.fromEntries(FIELDS.map(([k]) => [k, parseAmount(v[k])])) as Biz;
  const ready = draft.price > 0 && draft.sales > 0;
  const s = bizStats(draft);
  const advice = useAdvice(draft);
  const save = () => set({ biz: draft });
  const ask = () => {
    save();
    const q = Object.entries({ ...draft, profit: Math.round(s.profit) }).reduce((a, [k, n]) => a.replace(`{${k}}`, n.toLocaleString(lang)), t('askMaxQ'));
    router.push({ pathname: '/chat', params: { ask: q } });
  };
  return (
    <Screen back footer={<><Button title={t('save')} disabled={!ready} onPress={() => { save(); goBack(); }} />{ready ? <Button variant="ghost" title={t('askMax').replace('Max', coachName)} onPress={ask} /> : null}</>}>
      <Title size={32}>{t('bizNums')}</Title>
      {ready ? (
        <>
          <Silver style={{ borderRadius: 22, padding: 18, gap: 4 }}>
            <Text style={{ color: C.ink, fontWeight: '700' }}>{t('kProfit')}</Text>
            <Text style={{ color: C.ink, fontSize: 40, fontWeight: '800' }}>{money(Math.round(s.profit), lang)}</Text>
            <Text style={{ color: C.ink }}>{t('kBreak')}: {s.breakEven ?? '–'} · {t('kMargin')}: {Math.round(s.margin)} %</Text>
          </Silver>
          {advice ? <CoachBubble mood={s.profit < 0 || s.unit <= 0 ? 'worried' : 'happy'} text={advice} /> : null}
        </>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 }}>
        {FIELDS.map(([k, label]) => (
          <View key={k} style={{ width: k === 'buys' ? '100%' : '48%', gap: 6, justifyContent: 'flex-end' }}>
            <P small bold>{t(label)}</P>
            <Input value={v[k]} onChangeText={(x) => setV({ ...v, [k]: x })} keyboardType="decimal-pad" maxLength={10} placeholder="0" accessibilityLabel={t(label)} />
          </View>
        ))}
      </View>
      <P dim small>{t('dNote')}</P>
    </Screen>
  );
}
