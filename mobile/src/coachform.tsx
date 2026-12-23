import { Pressable, Text, View } from 'react-native';
import { Face } from './face';
import { useStore } from './lib/store';
import { C, Input, Navy, P, Silver } from './ui';

export function CoachForm({ name, setName, tone, setTone }: { name: string; setName: (v: string) => void; tone: number; setTone: (v: number) => void }) {
  const { t } = useStore();
  return (
    <View style={{ gap: 14 }}>
      <Face size={150} />
      <P bold>{t('name')}</P>
      <Input value={name} onChangeText={setName} maxLength={20} style={{ borderColor: C.text, fontSize: 21, fontWeight: '800' }} accessibilityLabel={t('name')} />
      <P bold>{t('tone')}</P>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[0, 1, 2].map((n) => (
          <Pressable key={n} accessibilityRole="button" accessibilityState={{ selected: tone === n }} onPress={() => setTone(n)} style={{ flex: 1, backgroundColor: tone === n ? '#7D8595' : C.navy, borderRadius: 14, paddingBottom: 4 }}>
            {tone === n
              ? <Silver style={{ height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{t(`tone${n}`)}</Text></Silver>
              : <View style={{ height: 50, borderRadius: 14, borderWidth: 2, borderColor: C.navy, backgroundColor: '#0A1022', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.text, fontSize: 16 }}>{t(`tone${n}`)}</Text></View>}
          </Pressable>
        ))}
      </View>
      <Navy style={{ padding: 16, borderRadius: 20, borderTopLeftRadius: 4, borderWidth: 2, borderColor: C.navy, overflow: 'hidden' }}>
        <P>{t('hello').replace('{n}', name.trim() || 'Max')}</P>
      </Navy>
    </View>
  );
}
