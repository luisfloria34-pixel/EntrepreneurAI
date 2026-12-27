import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Mood } from './lib/logic';
import { MascotHead } from './mascot';
import { C, Pressable, Silver } from './ui';

// Original line icons on a 24 grid
export const AVATARS: Record<string, string> = {
  smile: 'M8 9.5v.5M16 9.5v.5M7 15q5 5 10 0',
  money: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 .01 0M6 10v4M18 10v4',
  coins: 'M9 5c3 0 5 1 5 2s-2 2-5 2-5-1-5-2 2-2 5-2M4 7v4c0 1 2 2 5 2M10 13c0-1 2-2 5-2s5 1 5 2-2 2-5 2-5-1-5-2M10 13v4c0 1 2 2 5 2s5-1 5-2v-4',
  rocket: 'M12 3c4 2 6 6 5 11H7C6 9 8 5 12 3M12 8a1.6 1.6 0 1 0 .01 0M7 12l-3 3v3l4-2M17 12l3 3v3l-4-2M10 17l2 4 2-4',
  car: 'M3 16v-3l3-1 3-4h6l4 4 2 1v3h-2M3 16h2M9 16h6M7 14.5a2 2 0 1 0 .01 0M17 14.5a2 2 0 1 0 .01 0',
  crown: 'M4 17L3 7l5 4 4-6 4 6 5-4-1 10zM5 20h14',
  diamond: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l-1 5 4 11 4-11-1-5',
  bolt: 'M13 2L4 14h7l-1 8 10-13h-7z',
  star: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.5l6.3-.7z',
  target: 'M12 3a9 9 0 1 0 .01 0M12 7.5a4.5 4.5 0 1 0 .01 0M12 11.5v.5',
  house: 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6',
  plane: 'M21 3L3 11l7 2 2 8 9-18zM10 13l5-4',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 4 0 0 0 4 5M17 6h3a3 4 0 0 1-4 5M12 14v4M8 20h8',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3 11v1H9v-1a6 6 0 0 1 3-11',
};

/** 'bull' is the mascot, he is the coach unless somebody picks another picture */
export const Avatar = ({ id = 'smile', size = 120, mood = 'calm' }: { id?: string; size?: number; mood?: Mood }) => id === 'bull' ? (
  <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', backgroundColor: '#DCE6FF' }}><MascotHead size={size * 0.8} mood={mood} /></View>
) : (
  <Silver style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
    <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={id === 'smile' ? 2.4 : 1.6} strokeLinecap="round" strokeLinejoin="round">
      <Path d={AVATARS[id] ?? AVATARS.smile} />
    </Svg>
  </Silver>
);

export const AvatarPicker = ({ value, coach, onChange }: { value: string; coach?: boolean; onChange: (id: string) => void }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
    {(coach ? ['bull', ...Object.keys(AVATARS).filter((x) => x !== 'smile')] : Object.keys(AVATARS)).map((id) => (
      <Pressable key={id} accessibilityRole="button" accessibilityLabel={id} accessibilityState={{ selected: id === value }} onPress={() => onChange(id)}
        style={{ padding: 3, borderRadius: 30, borderWidth: 2, borderColor: id === value ? C.warn : 'transparent' }}>
        <Avatar id={id} size={44} />
      </Pressable>
    ))}
  </View>
);
