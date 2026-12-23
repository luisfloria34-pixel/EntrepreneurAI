import { Pressable, Text, View } from 'react-native';
import { C } from './ui';

export const HOURS = [8, 12, 18, 20];

export const Chips = <T extends string | number | null>({ items, value, onChange }: { items: [T, string][]; value: T; onChange: (v: T) => void }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
    {items.map(([v, label]) => (
      <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => onChange(v)}
        style={{ paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: v === value ? C.soft : C.navy, backgroundColor: v === value ? C.navy : '#0A1022' }}>
        <Text style={{ color: C.text, fontWeight: '700' }}>{label}</Text>
      </Pressable>
    ))}
  </View>
);
