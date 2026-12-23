import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { VOICES } from './voices';

// Films are German. Sources and build steps live in video-src/. 0 = how to learn (no mission).
export const hasVideo = (mission: number) => mission in VOICES;

async function voices(mission: number): Promise<string> {
  const asset = Asset.fromModule(VOICES[mission]);
  if (Platform.OS === 'web') return (await fetch(asset.uri)).text();
  await asset.downloadAsync();
  return new File(asset.localUri!).text();
}

/** Page for one lesson. `scene` is where to resume. Without its voice file a film still runs, with captions only. */
export async function videoPage(mission: number, scene: number, end: string) {
  const { PLAYER } = require('./player') as { PLAYER: string };
  const lessons = require('./lessons.json') as Record<string, unknown>;
  const spoken = await voices(mission).catch(() => '{}');
  const data = `window.CFG=${JSON.stringify({ id: mission, start: scene, end })};window.LESSON=${JSON.stringify(lessons[mission])};window.VOICE=${spoken}`;
  return PLAYER.replace('/*DATA*/', () => data);
}
