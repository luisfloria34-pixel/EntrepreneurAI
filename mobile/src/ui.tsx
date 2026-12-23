import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Svg, { Defs, LinearGradient as Grad, Path, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const C = { bg: '#03040A', navy: '#0D1B3E', line: '#2B4A8C', text: '#F5F5EF', sub: '#9CA3AF', warn: '#FF9F0A' };
export const SILVER = ['#FFFFFF', '#DDE1E7', '#8F96A2', '#F6F7F9', '#C2C7D0'] as const;

export function Screen({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  const i = useSafeAreaInsets();
  return (
    <LinearGradient colors={['#14285A', '#070D20', C.bg]} locations={[0, 0.4, 1]} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={[st.body, { paddingTop: i.top + 16 }]} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        {footer ? <View style={[st.footer, { paddingBottom: i.bottom + 16 }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

export const H = ({ children }: { children: React.ReactNode }) => <Text accessibilityRole="header" style={st.h}>{children}</Text>;
export const P = ({ children, dim }: { children: React.ReactNode; dim?: boolean }) => <Text style={[st.p, dim && { color: C.sub }]}>{children}</Text>;
export const Card = ({ children }: { children: React.ReactNode }) => <View style={st.card}>{children}</View>;

export function Button({ title, onPress, ghost, disabled }: { title: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={({ pressed }) => ({ opacity: disabled ? 0.45 : pressed ? 0.8 : 1 })}>
      {ghost ? <View style={[st.btn, st.ghost]}><Text style={[st.btnText, { color: C.text }]}>{title}</Text></View>
        : <LinearGradient colors={SILVER} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.btn}><Text style={st.btnText}>{title}</Text></LinearGradient>}
    </Pressable>
  );
}

export function Option({ title, onPress, on }: { title: string; onPress: () => void; on?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[st.opt, on && { borderColor: C.text }]}>
      <Text style={st.p}>{title}</Text>
    </Pressable>
  );
}

const BARS = [
  'M262 256H832L762 384H262Q232 384 232 354V286Q232 256 262 256Z',
  'M262 448H712L642 576H262Q232 576 232 546V478Q232 448 262 448Z',
  'M262 640H592L522 768H262Q232 768 232 738V670Q232 640 262 640Z',
];
/** one bar of the logo, for the intro animation */
export const LogoBar = ({ index }: { index: number }) => (
  <Svg width={150} height={32} viewBox={`232 ${256 + index * 192} 600 128`}>
    <Defs><Grad id={`b${index}`} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF" /><Stop offset="0.46" stopColor="#8F96A2" /><Stop offset="0.62" stopColor="#F6F7F9" /><Stop offset="1" stopColor="#868D99" /></Grad></Defs>
    <Path fill={`url(#b${index})`} d={BARS[index]} />
  </Svg>
);

export const Input = (p: TextInputProps) => <TextInput placeholderTextColor={C.sub} {...p} style={[st.opt, st.p, p.style]} />;

export const Logo = ({ size = 96 }: { size?: number }) => (
  <Svg width={size} height={(size * 512) / 600} viewBox="232 256 600 512" accessibilityLabel="EntrepreneurAI">
    <Defs><Grad id="s" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF" /><Stop offset="0.46" stopColor="#8F96A2" /><Stop offset="0.62" stopColor="#F6F7F9" /><Stop offset="1" stopColor="#868D99" /></Grad></Defs>
    <Path fill="url(#s)" d="M262 256H832L762 384H262Q232 384 232 354V286Q232 256 262 256ZM262 448H712L642 576H262Q232 576 232 546V478Q232 448 262 448ZM262 640H592L522 768H262Q232 768 232 738V670Q232 640 262 640Z" />
  </Svg>
);

const st = StyleSheet.create({
  body: { padding: 24, gap: 14, flexGrow: 1 },
  footer: { paddingHorizontal: 24, gap: 10 },
  h: { color: C.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  p: { color: C.text, fontSize: 16, lineHeight: 23 },
  card: { backgroundColor: 'rgba(20,38,80,0.55)', borderColor: 'rgba(150,175,235,0.16)', borderWidth: 1, borderRadius: 22, padding: 18, gap: 8 },
  btn: { minHeight: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ghost: { borderWidth: 1, borderColor: C.line },
  btnText: { fontSize: 17, fontWeight: '800', color: '#08090C', textAlign: 'center' },
  opt: { minHeight: 58, borderRadius: 18, borderWidth: 2, borderColor: '#1F3A6E', backgroundColor: 'rgba(10,16,34,0.85)', padding: 14, justifyContent: 'center' },
});
