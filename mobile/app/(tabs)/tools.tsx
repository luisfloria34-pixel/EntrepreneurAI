import { router, type Href } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { money } from '../../src/goalcard';
import { bizStats, dayKey } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { C, Card, Icon, IconTile, Navy, P, Pressable, Screen, Title, type IconName } from '../../src/ui';
import { tone } from '../../src/look';

// Goal, income, courses, certificates and community live in the profile, the coach has its own tab.
// [icon, title key, description key, target]
const TOOLS: [IconName, string, string, Href][] = [
  ['doc', 'promptsT', 'promptsD', '/prompts'], ['store', 'appsT', 'appsD', '/apps'],
  ['users', 'leadsT', 'leadsD', '/leads'], ['talk', 'sales', 'salesD', '/training'], ['calc', 'calc', 'calcD', '/calc'], ['bulb', 'caseT', 'caseD', '/cases'],
  ['repeat', 'review', 'reviewD', '/review'], ['cards', 'cards', 'cardsD', '/cards'], ['book', 'words', 'wordsD', '/words'], ['target', 'finder', 'finderD', '/quiz'],
];

export default function Tools() {
  const { t, lang, biz, leads } = useStore();
  const s = biz && bizStats(biz), due = leads.filter((l) => l.stage < 2 && l.next <= dayKey()).length;
  const { width, fontScale } = useWindowDimensions();
  const wide = fontScale > 1.25 || width < 330 ? '100%' : '48%'; // huge font: one tile per row
  return (
    <Screen tabs="tools" gap={14}>
      <Title>{t('tabTools')}</Title>
      <Pressable accessibilityRole="button" onPress={() => router.push('/business')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderColor: C.soft }}>
          <IconTile name="chart" silver />
          <View style={{ flex: 1, gap: 2 }}>
            <P bold style={{ fontSize: 18 }}>{t('tabBiz')}</P>
            <P dim small>{s ? `${t('kProfit')}: ${money(Math.round(s.profit), lang)}` : t('bizSub')}</P>
            {due ? <P small bold style={{ color: C.warn }}>{t('leadDue')}: {due}</P> : null}
          </View>
          <Icon name="next" size={18} color={C.sub} />
        </Card>
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {TOOLS.map(([icon, key, sub, href]) => (
          <Pressable key={key} accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => ({ width: wide, opacity: pressed ? 0.7 : 1 })}>
            <Navy style={{ minHeight: 138, borderRadius: 20, padding: 16, gap: 4, borderWidth: 1, borderColor: tone('rgba(170,190,240,0.18)'), overflow: 'hidden' }}>
              <View style={{ marginBottom: 8 }}><IconTile name={icon} size={40} silver={href === '/prompts' || href === '/apps'} /></View>
              <P bold>{t(key)}</P>
              <P dim small>{t(sub)}</P>
            </Navy>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
