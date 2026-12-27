// The certificate for a passed exam. The shared picture is a capture of exactly this view.
import * as Sharing from 'expo-sharing';
import React, { useRef } from 'react';
import { Platform, Share, Text, View, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { captureRef } from 'react-native-view-shot';
import { courseInfo } from './content';
import { examKey, type Chapter, type Model } from './lib/logic';
import { useStore } from './lib/store';
import { MascotHead } from './mascot';
import { LOGO, Silver } from './ui';

type ViewRef = React.ComponentRef<typeof View>;
const NAVY = '#14264F', GREY = '#5B667F';
const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });
const T = ({ children, style, fit }: { children: React.ReactNode; style?: TextStyle; fit?: boolean }) =>
  <Text maxFontSizeMultiplier={1} numberOfLines={fit ? 1 : undefined} adjustsFontSizeToFit={fit} minimumFontScale={0.5} style={[{ color: NAVY, textAlign: 'center', fontSize: 13 }, style]}>{children}</Text>;

export type Cert = { ch: Chapter; model: Model; day: string; score: number };

/** All certificates of this person, newest first */
export function useCerts(): Cert[] {
  const { exams, model } = useStore();
  return Object.entries(exams).map(([key, [day, score]]) => ({ ch: Number(key[0]) as Chapter, model: (key[1] as Model | undefined) ?? model ?? 'L', day, score }))
    .sort((a, b) => b.day.localeCompare(a.day) || b.ch - a.ch);
}
export const useCertName = () => {
  const { t, lang } = useStore();
  // chapter 2 belongs to one business, the others are the same for all
  return (c: Pick<Cert, 'ch' | 'model'>) => ({ chapter: t(`lv${c.ch}`).split(' · ')[0], topic: c.ch === 2 ? courseInfo(lang, c.model).name : t(`lv${c.ch}`).split(' · ')[1] });
};
export const certHref = (c: Pick<Cert, 'ch' | 'model'>) => `/certificate?id=${examKey(c.model, c.ch)}` as const;

export const Certificate = React.forwardRef<ViewRef, { data: Cert; name: string }>(({ data, name }, ref) => {
  const { t, lang, coachName } = useStore();
  const { chapter, topic } = useCertName()(data);
  const date = new Date(`${data.day}T12:00:00`).toLocaleDateString(lang, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const foot = (a: string, b: string, font?: string) => (
    <View style={{ flex: 1, gap: 4 }}>
      <T fit style={{ fontFamily: font, fontSize: 14, fontWeight: font ? '400' : '700', fontStyle: font ? 'italic' : 'normal' }}>{a}</T>
      <View style={{ height: 1, backgroundColor: '#B9C1D0' }} />
      <T fit style={{ fontSize: 10, color: GREY }}>{b}</T>
    </View>
  );
  return (
    <View ref={ref} collapsable={false} style={{ backgroundColor: '#FFFFFF', padding: 10 }}>
      <Silver style={{ padding: 3 }}>
        <View style={{ backgroundColor: '#FFFFFF', padding: 5 }}>
          <View style={{ borderWidth: 1, borderColor: NAVY, paddingHorizontal: 18, paddingTop: 26, paddingBottom: 20, alignItems: 'stretch', gap: 8 }}>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <Svg width={36} height={31} viewBox="232 256 600 512"><Path fill={NAVY} d={LOGO} /></Svg>
              <T style={{ fontWeight: '700', fontSize: 14 }}>EntrepreneurAI</T>
            </View>
            <T fit style={{ fontFamily: SERIF, fontSize: 34, marginTop: 12 }}>{t('certT')}</T>
            <T style={{ color: GREY, marginTop: 6 }}>{t('certFor')}</T>
            <T fit style={{ fontSize: name.length > 22 ? 16 : name.length > 14 ? 23 : 30, lineHeight: 38, fontWeight: '800', letterSpacing: -0.5 }}>{name || '…'}</T>
            <T style={{ color: GREY, marginTop: 4 }}>{t('certBy').replace('{c}', chapter)}</T>
            <T style={{ fontSize: 19, lineHeight: 24, fontWeight: '700' }}>{topic}</T>
            <T style={{ color: GREY }}>{t('certScore').replace('{n}', String(data.score))}</T>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 18 }}>
              {foot(date, t('certDate'))}
              <View style={{ width: 78, height: 78, borderRadius: 39, backgroundColor: '#E6EDFF', borderWidth: 3, borderColor: NAVY, alignItems: 'center', justifyContent: 'center' }}><MascotHead size={58} mood="happy" /></View>
              {foot(coachName, t('certCoach'), SERIF)}
            </View>
          </View>
        </View>
      </Silver>
    </View>
  );
});
Certificate.displayName = 'Certificate';

/** Returns the view ref and a share action that sends the certificate as a PNG (text if a picture is impossible) */
export function useShareCert(text: string) {
  const ref = useRef<ViewRef>(null);
  const share = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('no sharing');
      const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
    } catch {
      await Share.share({ message: text }).catch(() => {});
    }
  };
  return { ref, share };
}
