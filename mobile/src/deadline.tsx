// The task of the day: how long it still counts, and when the next lesson opens.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { dayKey, leftToday, type Due } from './lib/logic';
import { useStore } from './lib/store';
import { C, Card, IconTile, P } from './ui';

/** The time, renewed every half minute */
export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  return now;
}
const fill = (s: string, now: Date) => { const { h, m } = leftToday(now); return s.replace('{h}', String(h)).replace('{m}', String(m)); };

export function DeadlineCard({ due }: { due: Due }) {
  const { t } = useStore();
  const now = useClock(), late = due.day < dayKey(now);
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: C.warn }}>
      <IconTile name="clock" /><View style={{ flex: 1, gap: 2 }}><P bold style={{ color: C.warn }}>{late ? t('dueLate') : fill(t('dueLeft'), now)}</P><P dim small>{t('dueSub')}</P></View>
    </Card>
  );
}

export function OpensCard() {
  const { t } = useStore();
  const now = useClock();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <IconTile name="lock" /><View style={{ flex: 1, gap: 2 }}><P bold>{t('opensT')}</P><P dim small>{fill(t('opensIn'), now)}</P></View>
    </Card>
  );
}
