// The flame and the discount it earns. Shown to everyone who does not pay yet.
import { router } from 'expo-router';
import { View } from 'react-native';
import { dayKey, liveStreak, nextTier, streakDeal, TIERS } from './lib/logic';
import { useStore } from './lib/store';
import { C, Card, Flame, Icon, IconTile, P, Pressable, Silver, Text } from './ui';

/** Days of the streak, the discount that is earned now and the next one */
export function useFlame() {
  const { t, streak, lastDay, shields, exams } = useStore();
  const live = liveStreak(streak, lastDay, dayKey(), shields);
  const off = streakDeal(live, exams), next = nextTier(live, exams);
  const say = !next ? '' : t(next.left > 1 ? 'flNext' : next.left ? 'flNext1' : 'flExam').replace('{n}', String(next.left)).replace('{p}', String(next.off));
  return { live, off, next, say };
}

export function ShieldCard() {
  const { t, shields, duo } = useStore();
  if (!duo) return null;
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <IconTile name="shield" silver={shields > 0} /><View style={{ flex: 1, gap: 2 }}><P bold>{t('shT').replace('{n}', String(shields))}</P><P dim small>{t('shD')}</P></View>
    </Card>
  );
}

export function FlameCard({ href = '/rewards' }: { href?: '/rewards' | '/paywall' | null }) {
  const { t } = useStore();
  const { live, off, say } = useFlame();
  const top = TIERS[TIERS.length - 1].need;
  return (
    <Pressable accessibilityRole={href ? 'button' : 'summary'} disabled={!href} onPress={() => href && router.push(href)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      <Card style={{ gap: 12, borderColor: C.warn }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Flame size={38} color={live ? C.warn : C.sub} />
          <View style={{ flex: 1 }}>
            <P bold>{off ? t('flWon').replace('{p}', String(off)) : say}</P>
            <P dim small>{off && say ? say : t('flSub')}</P>
          </View>
          {href ? <Icon name="next" size={18} color={C.sub} /> : null}
        </View>
        <View accessibilityLabel={`${live} / ${top}`} style={{ flexDirection: 'row', gap: 12 }}>
          {TIERS.map((x, i) => {
            const from = i ? TIERS[i - 1].need : 0, part = Math.max(0, Math.min(1, (live - from) / (x.need - from)));
            return (
              <View key={x.need} style={{ flex: 1, gap: 6 }}>
                <View style={{ height: 10, borderRadius: 5, backgroundColor: C.idle, overflow: 'hidden' }}><View style={{ height: 10, borderRadius: 5, width: `${part * 100}%`, backgroundColor: C.warn }} /></View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <P dim small style={{ flexShrink: 1 }}>{x.need} {t('days')}{x.exam ? ` + ${t('exam')}` : ''}</P>
                  {off >= x.off ? <Silver style={{ borderRadius: 8, paddingHorizontal: 7, paddingVertical: 1 }}><Text style={{ color: C.ink, fontSize: 13, fontWeight: '800' }}>−{x.off}{'\u00a0'}%</Text></Silver>
                    : <P small bold>−{x.off}{'\u00a0'}%</P>}
                </View>
              </View>
            );
          })}
        </View>
      </Card>
    </Pressable>
  );
}
