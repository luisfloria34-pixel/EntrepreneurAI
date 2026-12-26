import { ScrollView, View } from 'react-native';
import { C, Pressable, tap, Text } from './ui';
import { tone } from './look';

export const HOURS = [8, 12, 18, 20];

type Props<T> = { items: [T, string][]; value: T; onChange: (v: T) => void; line?: boolean };
/** line = one row that scrolls sideways */
export function Chips<T extends string | number | null>({ items, value, onChange, line }: Props<T>) {
  const chips = items.map(([v, label]) => (
    <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => { tap(); onChange(v); }}
      style={{ paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: v === value ? C.soft : C.navy, backgroundColor: v === value ? C.navy : tone('#0A1022') }}>
      <Text style={{ color: C.text, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  ));
  return line
    ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -22, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 22 }}>{chips}</ScrollView>
    : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{chips}</View>;
}
