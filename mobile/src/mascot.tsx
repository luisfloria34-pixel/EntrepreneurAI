// The mascot: a small bull. The tip of his tail is the flame of the user. It goes grey when the streak is over.
import { useEffect, useId, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';
import type { Mood } from './lib/logic';
import { LOGO } from './ui';

const INK = '#0B1230', DARK = '#1C2F78', BROW = '#2443AE';
const line = { fill: 'none', strokeLinecap: 'round' } as const;

function Head({ mood, shut, skin, horn }: { mood: Mood; shut?: boolean; skin: string; horn: string }) {
  const up = mood === 'worried' ? 5 : 0;
  return (
    <G>
      <Path d="M52 52Q22 48 20 16Q19 8 26 13Q42 28 70 32ZM148 52Q178 48 180 16Q181 8 174 13Q158 28 130 32Z" fill={horn} />
      <Path d="M46 74Q18 62 10 78Q12 98 46 96ZM154 74Q182 62 190 78Q188 98 154 96Z" fill="#4A74F2" />
      <Path d="M42 83Q26 76 19 82Q24 91 42 90ZM158 83Q174 76 181 82Q176 91 158 90Z" fill="#FFB3A7" />
      <Path d="M40 88Q38 28 100 28Q162 28 160 88Q160 156 100 156Q40 156 40 88Z" fill={skin} />
      <Path d="M80 30Q84 12 100 16Q98 8 110 8Q122 14 120 31Q112 44 104 36Q98 48 90 37Q84 40 80 30Z" fill={DARK} />
      <Path d="M58 132Q58 108 100 108Q142 108 142 132Q142 158 100 158Q58 158 58 132Z" fill="#EDF2FF" />
      <Path d="M82 118q3-5 7-1M118 118q-3-5-7-1" stroke={DARK} strokeWidth={6} {...line} />
      {mood === 'happy' ? <Path d="M66 93q10-15 20 0M114 93q10-15 20 0" stroke={INK} strokeWidth={6} {...line} />
        : shut ? <Path d="M65 92q11 7 22 0M113 92q11 7 22 0" stroke={INK} strokeWidth={6} {...line} />
        : <>
          <Ellipse cx={76} cy={90} rx={14} ry={16} fill="#FFFFFF" /><Ellipse cx={124} cy={90} rx={14} ry={16} fill="#FFFFFF" />
          <Circle cx={78} cy={93 - up} r={8.5} fill={INK} /><Circle cx={122} cy={93 - up} r={8.5} fill={INK} />
          <Circle cx={81} cy={89 - up} r={3} fill="#FFFFFF" /><Circle cx={125} cy={89 - up} r={3} fill="#FFFFFF" />
        </>}
      {mood === 'happy' ? null : <Path d={mood === 'worried' ? 'M60 72L84 64M140 72L116 64' : 'M62 70Q74 62 88 69M138 70Q126 62 112 69'} stroke={BROW} strokeWidth={6} {...line} />}
      {mood === 'happy' ? <>
        <Path d="M84 131Q100 137 116 131Q114 150 100 150Q86 150 84 131Z" fill={INK} />
        <Path d="M91 144Q100 138 109 144Q106 150 100 150Q94 150 91 144Z" fill="#FF7A7A" />
      </> : <Path d={mood === 'worried' ? 'M89 141Q100 132 111 141' : 'M86 134Q100 146 114 134'} stroke={INK} strokeWidth={5} {...line} />}
    </G>
  );
}

const Paint = ({ id }: { id: string }) => (
  <Defs>
    <LinearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#6E97FF" /><Stop offset="1" stopColor="#3A62E8" /></LinearGradient>
    <LinearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor="#AEB7C8" /></LinearGradient>
  </Defs>
);
const useIds = () => useId().replace(/\W/g, '');

export function MascotHead({ size, mood = 'calm' }: { size: number; mood?: Mood }) {
  const id = useIds();
  return <Svg width={size} height={size * 0.86} viewBox="4 2 192 165"><Paint id={id} /><Head mood={mood} skin={`url(#${id}b)`} horn={`url(#${id}h)`} /></Svg>;
}

/** Whole figure. lit = the streak is alive. He breathes and blinks, and jumps when he is happy. */
export function Mascot({ size = 180, mood = 'calm', lit = true }: { size?: number; mood?: Mood; lit?: boolean }) {
  const id = useIds();
  const move = useRef(new Animated.Value(0)).current;
  const [shut, setShut] = useState(false);
  useEffect(() => {
    let live = true, blink: ReturnType<typeof setInterval> | undefined, open: ReturnType<typeof setTimeout> | undefined;
    const go = (toValue: number, duration: number, easing = Easing.inOut(Easing.quad)) => Animated.timing(move, { toValue, duration, easing, useNativeDriver: true });
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (!live || still) return;
      const breathe = Animated.loop(Animated.sequence([go(-0.02, 1300), go(0, 1300)]));
      if (mood === 'happy') Animated.sequence([1, 2].flatMap(() => [go(-0.11, 220, Easing.out(Easing.quad)), go(0, 200, Easing.in(Easing.quad))])).start(({ finished }) => { if (finished && live) breathe.start(); });
      else breathe.start();
      blink = setInterval(() => { setShut(true); open = setTimeout(() => setShut(false), 130); }, 3600);
    });
    return () => { live = false; clearInterval(blink); clearTimeout(open); move.stopAnimation(); };
  }, [mood, move]);
  const skin = `url(#${id}b)`, cheer = mood === 'happy';
  return (
    <Animated.View accessible={false} style={{ alignSelf: 'center', transform: [{ translateY: Animated.multiply(move, size) }] }}>
      <Svg width={size * 0.93} height={size} viewBox="0 0 220 238">
        <Paint id={id} />
        <Path d="M136 214Q186 222 190 186" stroke="#3A62E8" strokeWidth={8} {...line} />
        <Path d="M192 138C195 150 210 156 210 173A19 19 0 0 1 172 173C172 164 178 158 181 154C181 160 184 163 187 163C190 155 187 147 192 138Z" fill={lit ? '#FF9F0A' : '#8A93A6'} />
        <Path d="M191 164C193 170 199 173 199 180A8.5 8.5 0 0 1 182 180C182 174 188 171 191 164Z" fill={lit ? '#FFE08A' : '#C3CAD8'} />
        <Path d="M74 216v8M126 216v8" stroke={DARK} strokeWidth={26} {...line} />
        <Path d="M54 184Q54 148 100 148Q146 148 146 184V200Q146 226 118 226H82Q54 226 54 200Z" fill={skin} />
        <Path d="M74 196Q74 168 100 168Q126 168 126 196Q126 220 100 220Q74 220 74 196Z" fill="#DCE6FF" />
        <Path transform="translate(82.5 180) scale(0.066) translate(-232 -256)" d={LOGO} fill={DARK} />
        <Path d={cheer ? 'M62 178Q38 170 34 142M138 178Q162 170 166 142' : 'M62 176Q48 188 52 204M138 176Q152 188 148 204'} stroke="#5480F8" strokeWidth={18} {...line} />
        {[-1, 1].map((k) => <Circle key={k} cx={100 + k * (cheer ? 67 : 47)} cy={cheer ? 138 : 206} r={10} fill={DARK} />)}
        <Head mood={mood} shut={shut} skin={skin} horn={`url(#${id}h)`} />
      </Svg>
    </Animated.View>
  );
}
