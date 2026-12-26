// The receipt ("Bon"). The shared picture is a capture of exactly this view.
import * as Sharing from 'expo-sharing';
import React, { useRef } from 'react';
import { Platform, Share, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { captureRef } from 'react-native-view-shot';
import { LOGO } from './ui';

type ViewRef = React.ComponentRef<typeof View>;
const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });
const INK = '#161513';
const ink = { color: INK, fontFamily: MONO, fontSize: 15 } as const;

export type BonData = { kind: string; title: string; rows: [string, string][]; total: [string, string]; foot?: [string, string] };

const Row = ({ a, b, big }: { a: string; b: string; big?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
    <Text maxFontSizeMultiplier={1} style={[ink, big && { fontSize: 20, fontWeight: '700' }]}>{a}</Text>
    <Text maxFontSizeMultiplier={1} style={[ink, { fontWeight: '700', flexShrink: 1, textAlign: 'right' }, big && { fontSize: 20 }]}>{b}</Text>
  </View>
);
const Line = () => <View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: INK }} />;

export const Bon = ({ data }: { data: BonData }) => (
  <View>
    <View style={{ backgroundColor: '#FFFFFF', padding: 22, paddingTop: 24, gap: 12 }}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Svg width={34} height={29} viewBox="232 256 600 512"><Path fill={INK} d={LOGO} /></Svg>
        <Text maxFontSizeMultiplier={1} style={[ink, { fontWeight: '700', fontSize: 18 }]}>EntrepreneurAI</Text>
        <Text maxFontSizeMultiplier={1} style={[ink, { fontSize: 12, textAlign: 'center' }]}>{data.kind}</Text>
      </View>
      <Line />
      <Text maxFontSizeMultiplier={1} style={{ color: INK, fontSize: 26, lineHeight: 31, fontWeight: '800' }}>{data.title}</Text>
      {data.rows.map(([a, b]) => <Row key={a} a={a} b={b} />)}
      <Line />
      <Row a={data.total[0]} b={data.total[1]} big />
      {data.foot ? <Row a={data.foot[0]} b={data.foot[1]} /> : null}
    </View>
    <Svg width="100%" height={12} viewBox="0 0 280 12" preserveAspectRatio="none">
      <Path fill="#FFFFFF" d="M0 0H280V12L260 4L240 12L220 4L200 12L180 4L160 12L140 4L120 12L100 4L80 12L60 4L40 12L20 4L0 12Z" />
    </Svg>
  </View>
);

const asText = (d: BonData) => ['EntrepreneurAI · ' + d.kind, d.title, ...d.rows.map((r) => r.join(': ')), d.total.join(' ')].join('\n');

/** Returns the view ref and a share action that sends the Bon as a PNG (text if a picture is impossible) */
export function useShareBon(data: BonData) {
  const ref = useRef<ViewRef>(null);
  const share = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('no sharing');
      const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
    } catch {
      await Share.share({ message: asText(data) }).catch(() => {});
    }
  };
  return { ref, share };
}

/** Bon on a dark frame: the frame is part of the picture so it looks like in the app */
export const BonShot = React.forwardRef<ViewRef, { data: BonData }>(({ data }, ref) => (
  <View ref={ref} collapsable={false} style={{ backgroundColor: '#0A1022', padding: 18, borderRadius: 4 }}><Bon data={data} /></View>
));
