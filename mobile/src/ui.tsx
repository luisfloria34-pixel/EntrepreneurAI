// Design system, ported from the "EntrepreneurAI App Screens" design.
import MaskedView from '@react-native-masked-view/masked-view';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, DeviceEventEmitter, Easing, ImageBackground, Keyboard, KeyboardAvoidingView, Platform, Pressable as RNPressable, RefreshControl, ScrollView, StyleSheet, Text as RNText, TextInput, useWindowDimensions, View, type GestureResponderEvent, type PressableProps, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as Grad, Path, Stop } from 'react-native-svg';

import { BG, look, onLook, tone } from './look';

export const C = { bg: '#03040A', navy: '#1F3A6E', text: '#F5F5EF', sub: '#9CA3AF', soft: '#C8CED8', warn: '#FF9F0A', ink: '#08090C', idle: 'rgba(150,175,235,0.32)', danger: '#FF6B6B' };
const NAVY = C.navy, IDLE = C.idle;
export const SILVER = ['#FFFFFF', '#DDE1E7', '#8F96A2', '#F6F7F9', '#C2C7D0', '#868D99'] as const;
const STOPS = [0, 0.22, 0.46, 0.62, 0.8, 1] as const;
const card = () => [tone('rgba(34,66,134,0.62)'), tone('rgba(10,16,34,0.88)'), tone('rgba(5,8,18,0.92)')] as const;
// masked-view ships class typings that React 19 types reject
const Mask = MaskedView as unknown as React.ComponentType<{ maskElement: React.ReactElement; children: React.ReactNode }>;
const diag = { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };

export const Silver = ({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) =>
  <LinearGradient colors={SILVER} locations={STOPS} {...diag} style={style}>{children}</LinearGradient>;
export const Navy = ({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) =>
  <LinearGradient colors={card()} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={style}>{children}</LinearGradient>;

// A double tap counts once, also when the second tap already hits the next screen.
let lastPress = 0;
const once = (fn?: ((e: GestureResponderEvent) => void) | null) => fn ? (e: GestureResponderEvent) => {
  const now = Date.now();
  if (now - lastPress < 300) return;
  lastPress = now;
  fn(e);
} : undefined;
export const Pressable = ({ onPress, ...p }: PressableProps) => <RNPressable {...p} onPress={once(onPress)} />;

/** Follows the font size of the phone, but only as far as the layout can carry it */
export function Text({ onPress, ...p }: TextProps) {
  const size = StyleSheet.flatten(p.style)?.fontSize ?? 14;
  const narrow = useWindowDimensions().width < 350; // long words in headings must stay in one piece
  return <RNText maxFontSizeMultiplier={size >= 24 ? (narrow ? 1 : 1.2) : 1.5} {...p} onPress={once(onPress)} />;
}

export const tap = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };

/** Content that settles into place once. Used where a screen introduces something, not on every screen. */
export function Rise({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((r) => {
      if (!live) return;
      if (r) v.setValue(1);
      else Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
    return () => { live = false; v.stopAnimation(); };
  }, []);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>{children}</Animated.View>;
}

export function useKeyboard() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}

export const toTop = (tab: string) => { DeviceEventEmitter.emit(`top:${tab}`); };

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function Screen({ children, footer, pinned, page, back, left, right, tabs, gap = 12, image, sheet, onRefresh }: { image?: number; sheet?: boolean; // image = own background; sheet = shown as a card over the last screen (iOS)
  children?: React.ReactNode; footer?: React.ReactNode; pinned?: boolean; page?: string | number; // pinned = the footer holds a text field and never moves; page = a new value starts at the top again
  back?: boolean | (() => void); left?: React.ReactNode; right?: React.ReactNode; tabs?: boolean | string; gap?: number; // tabs = name of the tab
  onRefresh?: () => Promise<unknown> }) { // pull down to load again
  const i = useSafeAreaInsets();
  const kb = useKeyboard();
  const bottom = kb ? 8 : tabs ? i.bottom + 84 : i.bottom + 16;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [page]);
  // the open tab tapped again: back to the top, as in every other app
  useEffect(() => {
    if (typeof tabs !== 'string') return;
    const s = DeviceEventEmitter.addListener(`top:${tabs}`, () => scroll.current?.scrollTo({ y: 0, animated: true }));
    return () => s.remove();
  }, [tabs]);
  const [pulling, setPulling] = useState(false);
  const pull = () => { setPulling(true); tap(); const end = () => setPulling(false); Promise.race([onRefresh!(), new Promise((r) => setTimeout(r, 8000))]).then(end, end); };
  // Small phone, open keyboard or huge font: the buttons scroll with the content instead of covering it.
  const { height } = useWindowDimensions();
  const [footH, setFootH] = useState(0);
  const inline = !!footer && !pinned && (footH > height * 0.42 || (kb && height < 700));
  const foot = footer ? <View style={{ gap: 10 }} onLayout={(e) => setFootH(e.nativeEvent.layout.height)}>{footer}</View> : null;
  return (
    <ImageBackground source={image ?? BG[look()]} style={{ flex: 1, backgroundColor: C.bg }} resizeMode="cover" imageStyle={{ width: '100%', height: '100%' }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        <ScrollView ref={scroll} contentContainerStyle={{ flexGrow: 1, paddingTop: sheet && Platform.OS === 'ios' ? 18 : i.top + 10, paddingHorizontal: 22, paddingBottom: footer && !inline ? 30 : tabs ? bottom + 16 : bottom, gap }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} refreshControl={onRefresh ? <RefreshControl refreshing={pulling} onRefresh={pull} tintColor={C.soft} colors={[C.navy]} progressViewOffset={i.top} /> : undefined}>
          {back || left || right ? (
            <View style={st.topRow}>
              {back ? <Pressable accessibilityRole="button" accessibilityLabel="‹" onPress={typeof back === 'function' ? back : goBack} style={st.backBtn}><Text style={st.backTxt}>‹</Text></Pressable> : left ?? <View />}
              {right}
            </View>
          ) : null}
          {children}
          {inline ? foot : null}
        </ScrollView>
        {footer && !inline ? (
          <View style={{ paddingHorizontal: 22, paddingTop: 6, paddingBottom: bottom }}>
            {/* content fades out above the buttons instead of being cut */}
            <LinearGradient pointerEvents="none" colors={['rgba(3,4,10,0)', 'rgba(3,5,12,0.92)']} style={{ position: 'absolute', left: 0, right: 0, top: -30, height: 30 }} />
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(3,5,12,0.92)' }} />
            {foot}
          </View>
        ) : null}
      </KeyboardAvoidingView>
      {tabs && !footer && !kb ? <LinearGradient pointerEvents="none" colors={['rgba(3,4,10,0)', '#03040A']} locations={[0, 0.6]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: i.bottom + 110 }} /> : null}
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
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} onPress={() => { if (variant !== 'link') tap(); onPress(); }} disabled={disabled}>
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
export function Option({ title, onPress, on, icon }: { title: string; onPress: () => void; on?: boolean; icon?: IconName }) {
  const edge = on ? C.soft : C.navy;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); onPress(); }}>
      {({ pressed }) => (
        <View style={{ backgroundColor: edge, borderRadius: 16, paddingBottom: pressed ? 1 : 4, marginTop: pressed ? 3 : 0 }}>
          <View style={[st.opt, { borderColor: edge }]}><Navy style={StyleSheet.absoluteFill} />{icon ? <Icon name={icon} color={C.soft} /> : null}<Text style={[st.optTxt, { flex: 1 }]}>{title}</Text></View>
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

export const Input = (p: TextInputProps) => <TextInput placeholderTextColor={C.sub} keyboardAppearance="dark" selectionColor={C.soft} maxFontSizeMultiplier={1.4} {...p} style={[st.input, p.multiline && { textAlignVertical: 'top' }, p.style]} />;

/** Grouped list rows (profile, settings) */
export function Rows({ items }: { items: { icon?: IconName; title: string; value?: string; onPress: () => void; danger?: boolean }[] }) {
  return (
    <Navy style={st.rows}>
      {items.map((r, n) => (
        <Pressable key={r.title} accessibilityRole="button" onPress={r.onPress} style={({ pressed }) => [st.row, n > 0 && st.rowLine, pressed && { opacity: 0.6 }]}>
          {r.icon ? <Icon name={r.icon} size={20} color={r.danger ? C.danger : C.soft} /> : null}
          <Text style={[st.p, { flex: 1 }, r.danger && { color: C.danger }]}>{r.title}</Text>
          {r.value ? <Text numberOfLines={1} style={[st.p, { color: C.sub, maxWidth: '45%' }]}>{r.value}</Text> : null}
          {r.danger ? null : <Icon name="next" size={18} color={C.sub} />}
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
  chart: 'M3 21h18M6 21v-7M12 21V9M18 21V4',
  plan: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4',
  tools: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  camera: 'M3 8h4l2-3h6l2 3h4v11H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  send: 'M4 12l16-8-6 16-3-6z',
  next: 'M9 5l7 7-7 7',
  play: 'M7 4l13 8-13 8z',
  check: 'M5 12.5l4.5 4.5L19 7',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  target: 'M12 3a9 9 0 1 0 .01 0M12 7.5a4.5 4.5 0 1 0 .01 0M12 11.5v.5',
  coins: 'M12 4c4 0 7 1.3 7 3s-3 3-7 3-7-1.3-7-3 3-3 7-3M5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  talk: 'M3 4h12v9H8l-5 4zM18 9h3v11l-4-3h-6v-1',
  calc: 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3 11v1H9v-1a6 6 0 0 1 3-11',
  repeat: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5',
  cards: 'M8 7h12v14H8zM4 17V3h12',
  book: 'M5 4h13v16H5zM5 16h13M9 8h5',
  users: 'M9 5a3.5 3.5 0 1 0 .01 0M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5.5a3 3 0 0 1 0 6M18 14.5c2.3.8 3.5 2.6 3.5 5.5',
  user: 'M12 4a4 4 0 1 0 .01 0M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-4 0-5-4-2.5-4S12 7 12 7c0 0 0-4 2.5-4S16 7 12 7',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  globe: 'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  exit: 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  crown: 'M4 17L3 7l5 4 4-6 4 6 5-4-1 10zM5 20h14',
  hand: 'M15 3l6 6-3 3-6-6zM12.5 8.5L4 17l3 3 8.5-8.5',
  phone: 'M7 2h10v20H7zM11 18h2',
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3.5 2',
  bolt: 'M13 2L4 14h7l-1 8 10-13h-7z',
  gear: 'M4 7h9M19 7h1M16 4.5a2.5 2.5 0 1 0 .01 0M4 17h1M11 17h9M8 14.5a2.5 2.5 0 1 0 .01 0',
  store: 'M4 9l1.5-5h13L20 9M4 9h16v11H4zM10 20v-6h4v6',
};
export type IconName = keyof typeof ICONS;
export const Icon = ({ name, size = 22, color = C.text }: { name: IconName; size?: number; color?: string }) =>
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={ICONS[name]} /></Svg>;

/** Small square with an icon: tools, benefits, list rows */
export const IconTile = ({ name, size = 44, silver }: { name: IconName; size?: number; silver?: boolean }) => silver
  ? <Silver style={{ width: size, height: size, borderRadius: size * 0.3, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} size={size * 0.5} color={C.ink} /></Silver>
  : <LinearGradient colors={[tone('#2B4F96'), tone('#14264F')]} style={{ width: size, height: size, borderRadius: size * 0.3, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(200,215,255,0.22)' }}><Icon name={name} size={size * 0.5} color="#FFFFFF" /></LinearGradient>;

/** Centered opening of a screen that has little content */
export const Hero = ({ icon, title, sub }: { icon: IconName; title: string; sub?: string }) => (
  <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 24 }}>
    <IconTile name={icon} size={84} silver />
    <Title size={32} center>{title}</Title>
    {sub ? <P dim center>{sub}</P> : null}
  </View>
);

/** Icon, label and one line of text */
export const Benefit = ({ icon, title, sub }: { icon: IconName; title: string; sub?: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
    <IconTile name={icon} /><View style={{ flex: 1 }}><P bold>{title}</P>{sub ? <P dim small>{sub}</P> : null}</View>
  </View>
);

const make = () => StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: tone('rgba(20,30,62,0.75)'), alignItems: 'center', justifyContent: 'center' },
  backTxt: { color: C.text, fontSize: 24, marginTop: -3 },
  h: { color: C.text, fontWeight: '800', letterSpacing: -0.6 },
  p: { color: C.text, fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 20, padding: 16, gap: 8, borderWidth: 1, borderColor: tone('rgba(170,190,240,0.18)'), overflow: 'hidden' },
  btn: { minHeight: 54, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ghost: { borderWidth: 1, borderColor: tone('#2B4A8C'), backgroundColor: tone('rgba(8,12,28,0.6)') },
  btnText: { fontSize: 18, fontWeight: '800', color: C.ink, textAlign: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkTxt: { color: C.text, fontSize: 15, textAlign: 'center' },
  opt: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 16, borderWidth: 2, paddingHorizontal: 18, paddingVertical: 14, overflow: 'hidden', backgroundColor: tone('#0A1022') },
  optTxt: { color: C.text, fontSize: 18, fontWeight: '600' },
  input: { minHeight: 56, borderRadius: 16, borderWidth: 2, borderColor: C.navy, backgroundColor: tone('rgba(12,20,44,0.9)'), color: C.text, fontSize: 17, paddingHorizontal: 16, paddingVertical: 14 },
  rows: { borderRadius: 18, borderWidth: 1, borderColor: tone('rgba(170,190,240,0.18)'), overflow: 'hidden' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, gap: 10 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tone('rgba(170,190,240,0.2)') },
});
let st = make();
// a new look: colours and shared styles are made again, the screens then draw themselves with them
onLook(() => { C.navy = tone(NAVY); C.idle = tone(IDLE); st = make(); });
