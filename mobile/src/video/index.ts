import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { DATA, PLAYER as CLEAN, SCENES } from './clean';
import { VOICES, VOICES_EN } from './voices';

// Films speak German or English; screen text and captions follow the app language (lesson data is German).
// Sources and build steps live in video-src/. 0 = how to learn (no mission).
export const hasVideo = (mission: number) => mission in VOICES;

/** The new films: interactive, on white or black. They speak German or English; every other language gets the English film with its own captions. */
export const isClean = (mission: number) => mission in DATA;

async function cleanPage(mission: number, scene: number, end: string, lang: string, sub: string | null, dark: boolean) {
  const voice = lang === 'de' ? 'de' : 'en';
  const data = JSON.parse(await read(DATA[mission][voice])) as { next: string };
  const js = (x: unknown) => JSON.stringify(x).replace(/</g, '\\u003c');
  // 'Zur Mission' is the default label; the film knows a better one
  const label = end === 'Zur Mission' ? data.next : end === 'Fertig' ? (lang === 'de' ? 'Fertig' : 'Done') : lang === 'de' ? end : 'Next video';
  return CLEAN.replace('/*DATA*/', () => `window.DATA=${js(data)};window.CFG=${js({ id: mission, start: scene, end: label })};window.SUB=${js(sub)};window.LANG=${js(lang)};window.DARK=${js(dark)}`).replace('/*SCENES*/', () => SCENES[mission]);
}

const voices = (mission: number, lang: string) => read((lang === 'de' ? VOICES : VOICES_EN)[mission]);
async function read(module: number): Promise<string> {
  const asset = Asset.fromModule(module);
  if (Platform.OS === 'web') return (await fetch(asset.uri)).text();
  await asset.downloadAsync();
  return new File(asset.localUri!).text();
}

type Dict = Record<string, string>;
const dictionary = (lang: string): Dict => {
  if (lang === 'fr') return require('./tr.fr.json');
  if (lang === 'es') return require('./tr.es.json');
  if (lang === 'pt') return require('./tr.pt.json');
  if (lang === 'en') return require('./tr.en.json');
  return {}; // German is the source
};
const translate = (x: unknown, tr: Dict): unknown =>
  typeof x === 'string' ? (tr[x] ?? x)
  : Array.isArray(x) ? x.map((y) => translate(y, tr))
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, translate(v, tr)]))
  : x;

/** Page for one lesson. `scene` is where to resume. Without its voice file a film still runs, with captions only. */
export async function videoPage(mission: number, scene: number, end: string, lang = 'de', sub: string | null = null, dark = false) {
  if (isClean(mission)) return cleanPage(mission, scene, end, lang, sub, dark);
  const { PLAYER } = require('./player') as { PLAYER: string };
  const lessons = require('./lessons.json') as Record<string, unknown>;
  const tr = dictionary(lang);
  const audio = JSON.parse(await voices(mission, lang).catch(() => '{}')) as Dict;
  const spoken = Object.fromEntries(Object.entries(audio).map(([line, mp3]) => [tr[line] ?? line, mp3]));
  // the subtitle button: for every spoken line, the same line in the other languages
  const subs = Object.fromEntries(['de', 'en', 'fr', 'es', 'pt'].map((code) => {
    const other = dictionary(code);
    return [code, Object.fromEntries(Object.keys(audio).map((line) => [tr[line] ?? line, other[line] ?? line]))];
  }));
  const data = `window.LANG=${JSON.stringify(lang)};window.SUB=${JSON.stringify(sub)};window.SUBS=${JSON.stringify(subs)};window.TR=${JSON.stringify(tr)};window.CFG=${JSON.stringify({ id: mission, start: scene, end: tr[end] ?? end })};window.LESSON=${JSON.stringify(translate(lessons[mission], tr))};window.VOICE=${JSON.stringify(spoken)}`;
  return PLAYER.replace('/*DATA*/', () => data);
}
