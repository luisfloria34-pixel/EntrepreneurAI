import { File, Paths } from 'expo-file-system';
import { Redirect, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { promptFile } from '../../src/content/prompts';
import { useStore } from '../../src/lib/store';
import { Button, C, Card, P, Screen, Text, Title } from '../../src/ui';

export default function PromptScreen() {
  const { t, lang } = useStore();
  const file = promptFile(Number(useLocalSearchParams<{ id: string }>().id), lang);
  if (!file) return <Redirect href="/(tabs)" />;
  const share = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('no sharing');
      const f = new File(Paths.cache, file.name);
      if (f.exists) f.delete();
      f.create();
      f.write(file.text);
      await Sharing.shareAsync(f.uri, { mimeType: 'text/markdown', UTI: 'net.daringfireball.markdown' });
    } catch {
      await Share.share({ message: file.text }).catch(() => {}); // the text itself is better than nothing
    }
  };
  return (
    <Screen back footer={<Button title={t('promptShare')} onPress={share} />}>
      <Title size={32}>{t('promptT')}</Title>
      <P dim small>{t('promptNote')}</P>
      <Card style={{ padding: 18 }}>
        <P bold>{file.name}</P>
        <Text selectable style={{ color: C.soft, fontSize: 14, lineHeight: 21 }}>{file.text}</Text>
      </Card>
    </Screen>
  );
}
