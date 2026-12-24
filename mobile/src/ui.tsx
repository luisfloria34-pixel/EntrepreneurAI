// Design system, ported from the "EntrepreneurAI App Screens" design.
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ImageBackground, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as Grad, Path, Stop } from 'react-native-svg';

export const C = { bg: '#03040A', navy: '#1F3A6E', text: '#F5F5EF', sub: '#9CA3AF', soft: '#C8CED8', warn: '#FF9F0A', ink: '#08090C', idle: 'rgba(150,175,235,0.32)', danger: '#FF6B6B' };
export const SILVER = ['#FFFFFF', '#DDE1E7', '#8F96A2', '#F6F7F9', '#C2C7D0', '#868D99'] as const;
const STOPS = [0, 0.22, 0.46, 0.62, 0.8, 1] as const;
const CARD = ['rgba(34,66,134,0.62)', 'rgba(10,16,34,0.88)', 'rgba(5,8,18,0.92)'] as const;
// masked-view ships class typings that React 19 types reject
const Mask = MaskedView as unknown as React.ComponentType<{ maskElement: React.ReactElement; children: React.ReactNode }>;
const diag = { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };

export const Silver = ({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) =>
  <LinearGradient colors={SILVER} locations={STOPS} {...diag} style={style}>{children}</LinearGradient>;
export const Navy = ({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) =>
  <LinearGradient colors={CARD} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={style}>{children}</LinearGradient>;

export function useKeyboard() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function Screen({ children, footer, back, right, tabs, gap = 12 }: { children?: React.ReactNode; footer?: React.ReactNode; back?: boolean | (() => void); right?: React.ReactNode; tabs?: boolean; gap?: number }) {
  const i = useSafeAreaInsets();
  const kb = useKeyboard();
  const bottom = kb ? 8 : tabs ? i.bottom + 84 : i.bottom + 16;
  return (
    <ImageBackground source={require('../assets/bg.jpg')} style={{ flex: 1, backgroundColor: C.bg }} resizeMode="cover" imageStyle={{ width: '100%', height: '100%' }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: i.top + 10, paddingHorizontal: 22, paddingBottom: footer ? 14 : bottom, gap }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
          {back || right ? (
            <View style={st.topRow}>
              {back ? <Pressable accessibilityRole="button" accessibilityLabel="‹" onPress={typeof back === 'function' ? back : goBack} style={st.backBtn}><Text style={st.backTxt}>‹</Text></Pressable> : <View />}
              {right}
            </View>
          ) : null}
          {children}
        </ScrollView>
        {footer ? <View style={{ paddingHorizontal: 22, paddingBottom: bottom, gap: 10 }}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

/** Heading with the brushed-silver fill */
export function Title({ children, size = 38, center }: { children: React.ReactNode; size?: number; center?: boolean }) {
  const style: TextStyle = { fontSize: size, lineHeight: Math.round(size * 1.14), fontWeight: '800', letterSpacing: -0.6, textAlign: center ? 'center' : 'left' };
  if (Platform.OS === 'web') return <Text accessibilityRole="header" style={[style, { color: '#DDE1E7' }]}>{children}</Text>;
  return (
    <Mask maskElement={<Text style={style}>{children}</Text>}>
      <LinearGradient colors={['#FFFFFF', '#E8EBF0', '#9AA1AD', '#E4E7EC']} locations={[0, 0.45, 0.72, 1]}>
        <Text accessibilityRole="header" style={[style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </Mask>
  );
}

export const H = ({ children, center, size = 32 }: { children: React.ReactNode; center?: boolean; size?: number }) =>
  <Text accessibilityRole="header" style={[st.h, { fontSize: size, lineHeight: Math.round(size * 1.14) }, center && { textAlign: 'center' }]}>{children}</Text>;
export const P = ({ children, dim, small, center, bold, style }: { children: React.ReactNode; dim?: boolean; small?: boolean; center?: boolean; bold?: boolean; style?: StyleProp<TextStyle> }) =>
  <Text style={[st.p, dim && { color: C.sub }, small && { fontSize: 13, lineHeight: 19 }, center && { textAlign: 'center' }, bold && { fontWeight: '800' }, style]}>{children}</Text>;

export const Card = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) =>
  <Navy style={[st.card, style]}>{children}</Navy>;

type Variant = 'silver' | 'ghost' | 'link';
export function Button({ title, onPress, variant = 'silver', disabled, pill }: { title: string; onPress: () => void; variant?: Variant; disabled?: boolean; pill?: boolean }) {
  const radius = pill ? 28 : 18;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} onPress={onPress} disabled={disabled}>
      {({ pressed }) => variant === 'link' ? (
        <View style={[st.link, { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}><Text style={st.linkTxt}>{title}</Text></View>
      ) : variant === 'ghost' ? (
        <View style={[st.btn, st.ghost, { borderRadius: radius, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}><Text style={[st.btnText, { color: C.text }]}>{title}</Text></View>
      ) : (
        <View style={{ backgroundColor: '#7D8595', borderRadius: radius, paddingBottom: pressed ? 2 : 5, marginTop: pressed ? 3 : 0, opacity: disabled ? 0.45 : 1 }}>
          <Silver style={[st.btn, { borderRadius: radius }]}><Text style={st.btnText}>{title}</Text></Silver>
        </View>
      )}
    </Pressable>
  );
}

/** Answer tile with the raised edge */
export function Option({ title, onPress, on }: { title: string; onPress: () => void; on?: boolean }) {
  const edge = on ? C.soft : C.navy;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}>
      {({ pressed }) => (
        <View style={{ backgroundColor: edge, borderRadius: 16, paddingBottom: pressed ? 1 : 4, marginTop: pressed ? 3 : 0 }}>
          <View style={[st.opt, { borderColor: edge }]}><Navy style={StyleSheet.absoluteFill} /><Text style={st.optTxt}>{title}</Text></View>
        </View>
      )}
    </Pressable>
  );
}

export const Segments = ({ count, filled, height = 8, silver }: { count: number; filled: number; height?: number; silver?: boolean }) => (
  <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`${filled}/${count}`}>
    {Array.from({ length: count }, (_, n) => n < filled && silver
      ? <Silver key={n} style={{ flex: 1, height, borderRadius: height / 2 }} />
      : <View key={n} style={{ flex: 1, height, borderRadius: height / 2, backgroundColor: n < filled ? C.soft : C.idle }} />)}
  </View>
);

export const Input = (p: TextInputProps) => <TextInput placeholderTextColor={C.sub} {...p} style={[st.input, p.multiline && { textAlignVertical: 'top' }, p.style]} />;

/** Grouped list rows (profile, settings) */
export function Rows({ items }: { items: { title: string; value?: string; onPress: () => void; danger?: boolean }[] }) {
  return (
    <Navy style={st.rows}>
      {items.map((r, n) => (
        <Pressable key={r.title} accessibilityRole="button" onPress={r.onPress} style={({ pressed }) => [st.row, n > 0 && st.rowLine, pressed && { opacity: 0.6 }]}>
          <Text style={[st.p, r.danger && { color: C.danger }]}>{r.title}</Text>
          <Text style={[st.p, { color: C.sub }]}>{r.value ? `${r.value} ` : ''}›</Text>
        </Pressable>
      ))}
    </Navy>
  );
}

export const LOGO = 'M262 256H832L762 384H262Q232 384 232 354V286Q232 256 262 256ZM262 448H712L642 576H262Q232 576 232 546V478Q232 448 262 448ZM262 640H592L522 768H262Q232 768 232 738V670Q232 640 262 640Z';
export const Logo = ({ size = 26 }: { size?: number }) => (
  <Svg width={size} height={(size * 512) / 600} viewBox="232 256 600 512" accessibilityLabel="EntrepreneurAI">
    <Defs><Grad id="s" gradientUnits="userSpaceOnUse" x1="240" y1="240" x2="800" y2="800">{SILVER.map((c, n) => <Stop key={c} offset={STOPS[n]} stopColor={c} />)}</Grad></Defs>
    <Path fill="url(#s)" d={LOGO} />
  </Svg>
);
export const Brand = ({ center }: { center?: boolean }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: center ? 'center' : 'flex-start' }}>
    <Logo /><Text style={{ color: C.text, fontSize: 18, fontWeight: '800' }}>EntrepreneurAI</Text>
  </View>
);

export const Flame = ({ size = 18, color = C.warn }: { size?: number; color?: string }) =>
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}><Path d="M12 2c1 4 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 1-3 0-6 2-9z" /></Svg>;

const ICONS = {
  home: 'M3 11l9-8 9 8v10H3z',
  chat: 'M4 4h16v12H9l-5 4z',
  paths: 'M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM18 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  plan: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4',
  tools: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  camera: 'M3 8h4l2-3h6l2 3h4v11H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  send: 'M4 12l16-8-6 16-3-6z',
};
export type IconName = keyof typeof ICONS;
export const Icon = ({ name, size = 22, color = C.text }: { name: IconName; size?: number; color?: string }) =>
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={ICONS[name]} /></Svg>;

const st = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(20,30,62,0.75)', alignItems: 'center', justifyContent: 'center' },
  backTxt: { color: C.text, fontSize: 24, marginTop: -3 },
  h: { color: C.text, fontWeight: '800', letterSpacing: -0.6 },
  p: { color: C.text, fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 20, padding: 16, gap: 8, borderWidth: 1, borderColor: 'rgba(170,190,240,0.18)', overflow: 'hidden' },
  btn: { minHeight: 54, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ghost: { borderWidth: 1, borderColor: '#2B4A8C', backgroundColor: 'rgba(8,12,28,0.6)' },
  btnText: { fontSize: 18, fontWeight: '800', color: C.ink, textAlign: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkTxt: { color: C.text, fontSize: 15, textAlign: 'center' },
  opt: { minHeight: 58, borderRadius: 16, borderWidth: 2, paddingHorizontal: 18, paddingVertical: 14, justifyContent: 'center', overflow: 'hidden', backgroundColor: '#0A1022' },
  optTxt: { color: C.text, fontSize: 18, fontWeight: '600' },
  input: { minHeight: 56, borderRadius: 16, borderWidth: 2, borderColor: C.navy, backgroundColor: 'rgba(12,20,44,0.9)', color: C.text, fontSize: 17, paddingHorizontal: 16, paddingVertical: 14 },
  rows: { borderRadius: 18, borderWidth: 1, borderColor: 'rgba(170,190,240,0.18)', overflow: 'hidden' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, gap: 10 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(170,190,240,0.2)' },
});
