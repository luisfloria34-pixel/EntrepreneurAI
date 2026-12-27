// The cockpit of the own business: numbers, decisions to train, customers to call.
import { router } from 'expo-router';
import { View } from 'react-native';
import { CoachBubble } from '../../src/coach';
import { cases } from '../../src/content/cases';
import { useAdvice } from '../../src/advice';
import { GoalCard, money } from '../../src/goalcard';
import { bizStats, dayKey } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { Mascot } from '../../src/mascot';
import { Button, C, Card, H, Icon, IconTile, P, Pressable, Screen, Segments, Title, type IconName } from '../../src/ui';

export default function Business() {
  const { t, lang, biz, leads, cases: solved } = useStore();
  const all = cases(lang), next = all.findIndex((_, i) => !solved[i]);
  const s = biz && bizStats(biz);
  const advice = useAdvice();
  const today = dayKey();
  const open = leads.filter((l) => l.stage < 2), due = open.filter((l) => l.next <= today).length;
  const row = (icon: IconName, title: string, sub: string, go: () => void, alert = false) => (
    <Pressable key={title} accessibilityRole="button" onPress={go} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, ...(alert ? { borderColor: C.warn } : {}) }}>
        <IconTile name={icon} /><View style={{ flex: 1 }}><P bold>{title}</P><P small dim={!alert} style={alert ? { color: C.warn } : undefined}>{sub}</P></View><Icon name="next" size={18} color={C.sub} />
      </Card>
    </Pressable>
  );
  const kpi = (label: string, value: string, bad?: boolean) => (
    <View key={label} style={{ width: '48%', gap: 2 }}><P dim small>{label}</P><H size={24}>{value}</H>{bad ? <View style={{ height: 3, width: 28, borderRadius: 2, backgroundColor: C.danger }} /> : null}</View>
  );
  return (
    <Screen tabs gap={14}>
      <View><Title>{t('tabBiz')}</Title><P dim>{t('bizSub')}</P></View>
      {s ? (
        <>
          <Card style={{ padding: 18, gap: 14 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 }}>
              {kpi(t('kProfit'), money(Math.round(s.profit), lang), s.profit < 0)}
              {kpi(t('kHour'), s.perHour === null ? '–' : money(Math.round(s.perHour), lang), (s.perHour ?? 0) < 0)}
              {kpi(t('kMargin'), `${Math.round(s.margin)} %`, s.margin <= 0)}
              {kpi(t('kBreak'), s.breakEven === null ? '–' : String(s.breakEven), s.breakEven === null || s.breakEven > biz.sales)}
            </View>
            <Button variant="ghost" title={t('bizEdit')} onPress={() => router.push('/numbers')} />
          </Card>
          {advice ? <CoachBubble mood={s.profit < 0 || s.unit <= 0 ? 'worried' : 'happy'} text={advice} onPress={() => router.push('/numbers')} /> : null}
        </>
      ) : (
        <Card style={{ padding: 18, gap: 12 }}><Mascot size={130} /><H center size={24}>{t('bizEmpty')}</H><Button title={t('bizStart')} onPress={() => router.push('/numbers')} /></Card>
      )}
      <Pressable accessibilityRole="button" onPress={() => router.push(next < 0 ? '/cases' : `/case/${next}`)}>
        <Card style={{ padding: 18, gap: 10, borderColor: C.soft }}>
          <P dim small>{t('caseT')} · {Object.keys(solved).length} / {all.length}</P>
          <H size={22}>{next < 0 ? t('caseAll') : all[next].title}</H>
          <P dim>{next < 0 ? t('caseD') : all[next].story}</P>
          <Segments count={all.length} filled={Object.keys(solved).length} height={6} silver />
        </Card>
      </Pressable>
      {row('users', t('leadsT'), due ? `${t('leadDue')}: ${due}` : open.length ? `${t('leadOpen')}: ${money(open.reduce((a, l) => a + l.value, 0), lang)}` : t('leadsD'), () => router.push('/leads'), due > 0)}
      {row('coins', t('earnings'), t('earningsD'), () => router.push('/earnings'))}
      <GoalCard />
    </Screen>
  );
}
