// Right after a plan starts: the member card flies in, turns over and lights up.
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { daysUntil } from '../src/lib/logic';
import { DAILY, type Plan } from '../src/lib/plan';
import { useStore } from '../src/lib/store';
import { Button, C, Logo, P, Rise, Screen, Silver, Text, Title } from '../src/ui';
import { tone } from '../src/look';

const W = 300, H = 188;

export default function Unlocked() {
  const { t, name, lang, trialEnd } = useStore();
  const params = useLocalSearchParams<{ plan?: string; trial?: string }>();
  const trial = params.trial === '1';
  const days = trialEnd ? Math.max(1, daysUntil(trialEnd)) : 3;
  const plan: Plan = params.plan === 'plus' ? 'plus' : 'pro';
  const label = plan === 'pro' ? 'Pro' : 'Plus';
  const fly = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const [landed, setLanded] = useState(false);
  const finish = useRef(() => {});
  const [count, setCount] = useState(0);

  useEffect(() => {
    let live = true;
    const land = () => { if (live) { finish.current = () => {}; setLanded(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); } };
    // nobody has to wait: a tap jumps to the end, from wherever the card is
    finish.current = () => { finish.current = () => {}; Animated.spring(fly, { toValue: 1, speed: 20, bounciness: 4, useNativeDriver: true }).start(); setLanded(true); };
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (!live) return;
      if (still) { fly.setValue(1); return land(); }
      Animated.timing(fly, { toValue: 1, duration: 1500, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: true }).start();
      setTimeout(() => {
        if (!live) return;
        land();
        Animated.timing(ring, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
        Animated.timing(shine, { toValue: 1, duration: 900, delay: 150, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
      }, 950);
    });
    return () => { live = false; };
  }, []);

  // the daily questions count up from the free amount
  useEffect(() => {
    if (!landed) return;
    const from = DAILY.free, to = DAILY[plan], start = Date.now();
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - start) / 900);
      setCount(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
      if (k === 1) clearInterval(id);
    }, 33);
    return () => clearInterval(id);
  }, [landed, plan]);

  const turn = (from: string, to: string) => fly.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const move = [
    { perspective: 900 },
    { translateY: fly.interpolate({ inputRange: [0, 1], outputRange: [380, 0] }) },
    { scale: fly.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
  ];
  const ink = plan === 'pro' ? C.ink : C.text;
  const face = (
    <View style={{ flex: 1, padding: 20, justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text maxFontSizeMultiplier={1} style={{ color: ink, fontSize: 15, fontWeight: '800' }}>EntrepreneurAI</Text>
        {plan === 'pro' ? <View style={{ backgroundColor: C.ink, borderRadius: 10, padding: 8 }}><Logo size={22} /></View> : <Logo size={30} />}
      </View>
      <Text maxFontSizeMultiplier={1} style={{ color: ink, fontSize: 52, lineHeight: 56, fontWeight: '800', letterSpacing: -1.5 }}>{label}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text maxFontSizeMultiplier={1} numberOfLines={1} style={{ color: ink, fontSize: 14, fontWeight: '700', flexShrink: 1 }}>{name || t('member')}</Text>
        <Text maxFontSizeMultiplier={1} style={{ color: ink, fontSize: 14, fontWeight: '700' }}>{new Date().toLocaleDateString(lang, { month: '2-digit', year: 'numeric' })}</Text>
      </View>
    </View>
  );

  return (
    <Screen footer={landed ? <Rise delay={700} style={{ gap: 6 }}>
      <Button title={t('discover')} onPress={() => router.replace('/tour')} />
      <Button variant="link" title={t('letsGo')} onPress={() => router.dismissTo('/(tabs)')} />
    </Rise> : <View style={{ height: 108 }} />}>
      <View onTouchStart={() => finish.current()} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <View style={{ width: W, height: H }} accessible accessibilityLabel={`EntrepreneurAI ${label}`}>
          {[1.16, 1.32].map((s) => (
            <Animated.View key={s} pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 34, borderWidth: 1.5, borderColor: C.soft, opacity: ring.interpolate({ inputRange: [0, 0.08, 1], outputRange: [0, 0.7, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, s] }) }] }]} />
          ))}
          <Animated.View style={[StyleSheet.absoluteFill, st.card, { opacity: fly.interpolate({ inputRange: [0, 0.2], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [...move, { rotateY: turn('-180deg', '180deg') }] }]}>
            <LinearGradient colors={[tone('#1F3A6E'), tone('#070C1C')]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Logo size={90} /></LinearGradient>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, st.card, { opacity: fly.interpolate({ inputRange: [0, 0.2], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [...move, { rotateY: turn('-360deg', '0deg') }] }]}>
            {plan === 'pro' ? <Silver style={{ flex: 1 }}>{face}</Silver>
              : <LinearGradient colors={[tone('#35599F'), tone('#14264F'), tone('#0A1329')]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>{face}</LinearGradient>}
            <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -20, bottom: -20, width: 90, opacity: shine.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-110, W + 30] }) }, { skewX: '-18deg' }] }}>
              <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
            </Animated.View>
          </Animated.View>
        </View>
        <View style={{ minHeight: 170, alignItems: 'center' }}>
          {landed ? <>
            <Rise><Title size={36} center>{trial ? t('trialT').replace('{n}', String(days)) : t('youAre').replace('{n}', label)}</Title></Rise>
            <Rise delay={150} style={{ alignItems: 'center', marginTop: 10 }}>
              <Text style={{ color: C.text, fontSize: 54, lineHeight: 60, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{count}</Text>
              <P dim center>{t('pwRowCoach')}</P>
              {trial ? <P small center style={{ marginTop: 10 }}>{t('trialSub')}</P> : null}
            </Rise>
          </> : null}
        </View>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({ card: { borderRadius: 22, overflow: 'hidden', backfaceVisibility: 'hidden' } });
