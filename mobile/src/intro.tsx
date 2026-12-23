// Opening animation: silver drops run together and form the logo, then a light sweep.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, View } from 'react-native';
import { Logo, Silver } from './ui';

const W = 180, H = (W * 512) / 600;
// target points on the three bars (logo coordinates 232..832 x 256..768)
const TARGETS = [[290, 320], [420, 320], [560, 320], [720, 320], [290, 512], [430, 512], [590, 512], [290, 704], [440, 704]];

export function Intro({ onDone }: { onDone: () => void }) {
  const drops = useRef(TARGETS.map(() => new Animated.Value(0))).current;
  const logo = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((r) => { if (r) { setReduced(true); logo.setValue(1); setTimeout(onDone, 500); } });
    const a = Animated.sequence([
      Animated.stagger(70, drops.map((v) => Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.bezier(0.6, 0, 0.2, 1), useNativeDriver: true }))),
      Animated.timing(logo, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(shine, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]);
    a.start(({ finished }) => finished && onDone());
    return () => a.stop();
  }, []);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="EntrepreneurAI" onPress={onDone} style={{ width: W, height: H }}>
      {reduced ? null : drops.map((v, n) => {
        const [x, y] = TARGETS[n];
        const left = ((x - 232) / 600) * W - 16, top = ((y - 256) / 512) * H - 16;
        const angle = (n / TARGETS.length) * Math.PI * 2;
        return (
          <Animated.View key={n} style={{ position: 'absolute', left, top, opacity: Animated.multiply(v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] }), logo.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })), transform: [
            { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [Math.cos(angle) * 190, 0] }) },
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [Math.sin(angle) * 260, 0] }) },
            { scale: v.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0.3, 0.9, 1.15] }) },
          ] }}>
            <Silver style={{ width: 32, height: 32, borderRadius: 16 }} />
          </Animated.View>
        );
      })}
      <Animated.View style={{ opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [1.07, 1] }) }] }}>
        <Logo size={W} />
      </Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: 50, opacity: shine.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 0.8, 0.8, 0] }), transform: [{ translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-70, W + 30] }) }, { skewX: '-18deg' }] }}>
          <LinearGradient colors={['transparent', 'rgba(255,255,255,0.75)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
