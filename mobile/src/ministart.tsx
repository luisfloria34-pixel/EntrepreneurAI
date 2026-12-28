// Starting is the hard part: three minutes on the clock, nothing more to decide.
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { useStore } from './lib/store';
import { Button, Card, H, P } from './ui';

export function MiniStart() {
  const { t } = useStore();
  const [end, setEnd] = useState<number | null>(null);
  const [left, setLeft] = useState(180);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) { clearInterval(id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
    }, 500);
    return () => clearInterval(id);
  }, [end]);
  if (!end) return <Button variant="ghost" title={t('miniBtn')} onPress={() => { setLeft(180); setEnd(Date.now() + 180000); }} />;
  return <Card style={{ alignItems: 'center', gap: 6 }}><H size={34}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</H><P center dim small>{t(left ? 'miniGo' : 'miniEnd')}</P></Card>;
}
