// The coach is the one who gives the task, takes the proof and reacts. This is how he speaks outside the chat.
import { View } from 'react-native';
import { Avatar } from './avatars';
import type { Mood } from './lib/logic';
import { useStore } from './lib/store';
import { tone } from './look';
import { Navy, P, Pressable } from './ui';

export function CoachBubble({ text, mood, onPress }: { text: string; mood?: Mood; onPress?: () => void }) {
  const { coachAvatar, coachName } = useStore();
  return (
    <Pressable accessibilityRole={onPress ? 'button' : 'text'} accessibilityLabel={`${coachName}: ${text}`} disabled={!onPress} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-end', gap: 10, opacity: pressed ? 0.75 : 1 })}>
      <Avatar id={coachAvatar} mood={mood} size={52} />
      <Navy style={{ flex: 1, borderRadius: 20, borderBottomLeftRadius: 5, paddingHorizontal: 15, paddingVertical: 11, borderWidth: 1, borderColor: tone('rgba(170,190,240,0.25)'), overflow: 'hidden' }}>
        <P dim small>{coachName}</P>
        <P bold>{text}</P>
      </Navy>
    </Pressable>
  );
}
