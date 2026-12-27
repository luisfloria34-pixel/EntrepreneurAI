import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { DATA, PLAYER, SCENES } from './clean';
import { filmLang } from './lang';

// Interactive films on white or black, built in video-src/clean. They speak German or English;
// every other language gets the English film with its own captions. 0 = how to learn (no mission).
export const hasVideo = (mission: number) => mission in DATA;

async function read(module: number): Promise<string> {
  const asset = Asset.fromModule(module);
  if (Platform.OS === 'web') return (await fetch(asset.uri)).text();
  await asset.downloadAsync();
  return new File(asset.localUri!).text();
}

/** Page for one lesson. `scene` is where to resume, `go` starts without the start screen. */
export async function videoPage(mission: number, scene: number, end: string, app = 'de', sub: string | null = null, dark = false, go = false, rate = 1) {
  const { lang, captions } = filmLang(sub, app);
  const voice = lang === 'de' ? 'de' : 'en';
  const data = JSON.parse(await read(DATA[mission][voice])) as { next: string };
  const js = (x: unknown) => JSON.stringify(x).replace(/</g, '\\u003c');
  // 'Zur Mission' is the default label; the film knows a better one
  const label = end === 'Zur Mission' ? data.next : end === 'Fertig' ? (voice === 'de' ? 'Fertig' : 'Done') : voice === 'de' ? end : 'Next video';
  return PLAYER.replace('/*DATA*/', () => `window.DATA=${js(data)};window.CFG=${js({ id: mission, start: scene, end: label, app: 1, go, rate })};window.SUB=${js(captions ? lang : 'off')};window.LANG=${js(lang)};window.DARK=${js(dark)}`).replace('/*SCENES*/', () => SCENES[mission]);
}
