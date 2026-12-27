import { View } from 'react-native';
import { Avatar, AvatarPicker } from './avatars';
import { Mascot } from './mascot';
import { useStore } from './lib/store';
import { C, Input, Navy, P, Pressable, Silver, Text } from './ui';
import { tone as tint } from './look';

export function CoachForm({ name, setName, tone, setTone, avatar, setAvatar }: { name: string; setName: (v: string) => void; tone: number; setTone: (v: number) => void; avatar: string; setAvatar: (v: string) => void }) {
  const { t } = useStore();
  return (
    <View style={{ gap: 14 }}>
      {avatar === 'bull' ? <Mascot size={150} /> : <Avatar id={avatar} size={130} />}
      <P bold>{t('coachAvatar')}</P>
      <AvatarPicker coach value={avatar} onChange={setAvatar} />
      <P bold>{t('name')}</P>
      <Input value={name} onChangeText={setName} maxLength={20} style={{ borderColor: C.text, fontSize: 21, fontWeight: '800' }} accessibilityLabel={t('name')} />
      <P bold>{t('tone')}</P>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[0, 1, 2].map((n) => (
          <Pressable key={n} accessibilityRole="button" accessibilityState={{ selected: tone === n }} onPress={() => setTone(n)} style={{ flex: 1, backgroundColor: tone === n ? '#7D8595' : C.navy, borderRadius: 14, paddingBottom: 4 }}>
            {tone === n
              ? <Silver style={{ minHeight: 50, paddingVertical: 6, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{t(`tone${n}`)}</Text></Silver>
              : <View style={{ minHeight: 50, paddingVertical: 6, borderRadius: 14, borderWidth: 2, borderColor: C.navy, backgroundColor: tint('#0A1022'), alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.text, fontSize: 16 }}>{t(`tone${n}`)}</Text></View>}
          </Pressable>
        ))}
      </View>
      <Navy style={{ padding: 16, borderRadius: 20, borderTopLeftRadius: 4, borderWidth: 2, borderColor: C.navy, overflow: 'hidden' }}>
        <P>{t('hello').replace('{n}', name.trim() || 'Max')}</P>
      </Navy>
    </View>
  );
}
