// Swipeable introduction of the features. Each page shows a small working picture of the real screen.
import React, { useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Avatar } from './avatars';
import { useStore } from './lib/store';
import { C, Card, H, Icon, IconTile, Logo, Navy, P, Segments, Silver, Text, Title, type IconName } from './ui';
import { tone } from './look';

export type Feature = 'missions' | 'videos' | 'coach' | 'goal' | 'rewards' | 'training' | 'bons' | 'tools' | 'community';
export const FEATURES: Feature[] = ['coach', 'missions', 'videos', 'goal', 'training', 'rewards', 'bons', 'tools', 'community'];

const bubble = { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '86%' } as const;

function Picture({ f }: { f: Feature }) {
  const { t, coachAvatar } = useStore();
  if (f === 'coach') return (
    <View style={{ gap: 12 }}>
      <Avatar id={coachAvatar} size={72} />
      <View style={[bubble, { alignSelf: 'flex-end', backgroundColor: C.navy, borderBottomRightRadius: 4 }]}><P>{t('h1')}</P></View>
      <Navy style={[bubble, { alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: tone('rgba(170,190,240,0.25)'), overflow: 'hidden' }]}><P>{t('l4r')}</P></Navy>
    </View>
  );
  if (f === 'missions') return (
    <View style={{ gap: 10 }}>
      {[1, 2, 3].map((n) => (
        <Navy key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: n === 2 ? C.soft : 'transparent', opacity: n === 3 ? 0.6 : 1 }}>
          <IconTile name={n === 1 ? 'check' : n === 2 ? 'play' : 'lock'} size={40} silver={n === 1} />
          <P bold style={{ flex: 1 }}>{t(`l${n}t`)}</P>
        </Navy>
      ))}
    </View>
  );
  if (f === 'videos') return (
    <View style={{ aspectRatio: 16 / 9, borderRadius: 18, borderWidth: 2, borderColor: tone('#2B4A8C'), backgroundColor: tone('#060A18'), overflow: 'hidden' }}>
      <View style={{ position: 'absolute', right: 10, top: 10, borderRadius: 10, borderWidth: 1, borderColor: C.soft, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: C.text, fontSize: 11, fontWeight: '800' }}>CC</Text></View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Silver style={{ width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' }}><Icon name="play" size={28} color={C.ink} /></Silver>
      </View>
      <P bold center small style={{ paddingBottom: 12, paddingHorizontal: 14 }}>{t('l1r')}</P>
    </View>
  );
  if (f === 'goal') return (
    <Card>
      <P dim small>{t('myGoal').toUpperCase()}</P>
      <H size={24}>{t('gp0')}</H>
      <P bold style={{ color: C.warn }}>{t('daysLeft').replace('{n}', '364')}</P>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: C.idle, overflow: 'hidden', marginTop: 6 }}><Silver style={{ height: 8, width: '34%' }} /></View>
    </Card>
  );
  if (f === 'training') return (
    <View style={{ gap: 10 }}>
      <Card><H size={20}>{t('ob0')}</H></Card>
      <View style={{ borderRadius: 16, borderWidth: 2, borderColor: C.navy, padding: 12, opacity: 0.55 }}><P small>{t('ob0c')}</P></View>
      <View style={{ borderRadius: 16, borderWidth: 2, borderColor: C.soft, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }}><P small style={{ flex: 1 }}>{t('ob0a')}</P><Icon name="check" color={C.soft} /></View>
    </View>
  );
  if (f === 'rewards') return (
    <Card style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: 7 }, (_, n) => <Silver key={n} style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={18} color={C.ink} /></Silver>)}
      </View>
      <H size={28}>-20 % Plus</H>
      <P dim small>{t('needStreak').replace('{n}', '7')}</P>
    </Card>
  );
  if (f === 'bons') return (
    <View style={{ alignSelf: 'center', width: 220, backgroundColor: '#FFFFFF', padding: 18, gap: 8, transform: [{ rotate: '-3deg' }] }}>
      <Text style={{ color: C.ink, fontWeight: '800', textAlign: 'center', fontSize: 15 }}>EntrepreneurAI</Text>
      <View style={{ borderTopWidth: 1, borderColor: C.ink, borderStyle: 'dashed' }} />
      <Text style={{ color: C.ink, fontWeight: '800', fontSize: 18 }}>{t('l1t')}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.ink }}>{t('proofDone')}</Text><Text style={{ color: C.ink }}>✓</Text></View>
      <View style={{ borderTopWidth: 1, borderColor: C.ink, borderStyle: 'dashed' }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.ink, fontWeight: '800' }}>{t('total')}</Text><Text style={{ color: C.ink, fontWeight: '800' }}>+50 XP</Text></View>
    </View>
  );
  if (f === 'tools') return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>
      {([['calc', 'calc'], ['coins', 'earnings'], ['repeat', 'review'], ['cards', 'cards'], ['book', 'words'], ['bulb', 'finder']] as [IconName, string][]).map(([icon, k]) => (
        <View key={k} style={{ width: '33.3%', alignItems: 'center', gap: 6 }}><IconTile name={icon} size={56} /><Text numberOfLines={1} style={{ color: C.soft, fontSize: 12, fontWeight: '700' }}>{t(k)}</Text></View>
      ))}
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      {(['h2', 'l6r'] as const).map((k, n) => <Card key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Avatar id={n ? 'star' : 'rocket'} size={40} /><P style={{ flex: 1 }}>{t(k)}</P></Card>)}
    </View>
  );
}

/** cover = first page with the logo and the promise (welcome screen) */
export function useTour(features: Feature[], cover = false) {
  const { t } = useStore();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(0);
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const count = features.length + (cover ? 1 : 0);
  const pictureHeight = Math.max(200, Math.min(290, height * 0.34));
  const next = () => { const n = Math.min(count - 1, at + 1); ref.current?.scrollTo({ x: n * width, animated: true }); setAt(n); };
  const page = (key: string, picture: React.ReactNode, title: string, sub: string) => (
    <View key={key} style={{ width, paddingHorizontal: 26, justifyContent: 'center', gap: 18 }}>
      <View style={{ height: pictureHeight, justifyContent: 'center' }}>{picture}</View>
      <View style={{ minHeight: 130, gap: 8 }}><Title size={30} center>{title}</Title><P dim center>{sub}</P></View>
    </View>
  );
  const view = (
    <>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -22, flexGrow: 1, flexShrink: 0 }}
        scrollEventThrottle={32} onScroll={(e) => { const n = Math.round(e.nativeEvent.contentOffset.x / width); if (n !== at && n >= 0 && n < count) setAt(n); }}>
        {cover ? page('cover', <View style={{ alignItems: 'center' }}><Logo size={150} /></View>, t('welcome'), t('tagline')) : null}
        {features.map((f) => page(f, <Picture f={f} />, t(`f_${f}`), t(`f_${f}D`)))}
      </ScrollView>
      <View style={{ paddingHorizontal: 60 }}><Segments count={count} filled={at + 1} height={4} silver /></View>
    </>
  );
  return { view, next, last: at === count - 1 };
}
