// Programs for the work, own course first. Every link opens the official page.
import { openBrowserAsync } from 'expo-web-browser';
import { View } from 'react-native';
import { courseInfo } from '../src/content';
import { APPS, type App } from '../src/content/apps';
import { useStore } from '../src/lib/store';
import { C, Card, Icon, P, Pressable, Screen, Title } from '../src/ui';

export default function Apps() {
  const { t, lang, model } = useStore();
  const own = model ?? 'L', at = ['de', 'en', 'fr', 'es', 'pt'].indexOf(lang);
  const group = (title: string, list: App[]) => (
    <View style={{ gap: 10, marginTop: 10 }}>
      <P bold>{title}</P>
      {list.map((a) => (
        <Pressable key={a.name} accessibilityRole="link" onPress={() => openBrowserAsync(a.url).catch(() => {})}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}><View style={{ flex: 1, gap: 2 }}><P bold>{a.name}</P><P dim small>{a.what[at]}</P></View><Icon name="next" size={18} color={C.sub} /></Card>
        </Pressable>
      ))}
    </View>
  );
  return (
    <Screen back gap={10}>
      <Title>{t('appsT')}</Title>
      <P dim small>{t('appsNote')}</P>
      {group(courseInfo(lang, own).name, APPS.filter((a) => a.for?.includes(own)))}
      {group(t('forAll'), APPS.filter((a) => !a.for))}
      {group(t('otherCourses'), APPS.filter((a) => a.for && !a.for.includes(own)))}
    </Screen>
  );
}
