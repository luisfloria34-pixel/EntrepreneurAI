import type { Model } from '../lib/logic';

// Voices per mission, loaded only when a lesson opens. Built by video-src/build.py.
// Videos are German; more courses go here.
const VOICES: Record<number, () => Record<string, string>> = {
  1: () => require('./voice/1.json'),
  2: () => require('./voice/2.json'),
  3: () => require('./voice/3.json'),
  4: () => require('./voice/4.json'),
  5: () => require('./voice/5.json'),
  6: () => require('./voice/6.json'),
  7: () => require('./voice/7.json'),
  901: () => require('./voice/901.json'),
  902: () => require('./voice/902.json'),
  903: () => require('./voice/903.json'),
  904: () => require('./voice/904.json'),
  905: () => require('./voice/905.json'),
  906: () => require('./voice/906.json'),
};

export const hasVideo = (model: Model, mission: number) => model === 'R' && mission in VOICES;

/** Page for one lesson. `scene` is where to resume. */
export function videoPage(mission: number, scene: number, end: string) {
  const { PLAYER } = require('./player') as { PLAYER: string };
  const data = `window.CFG=${JSON.stringify({ id: mission, start: scene, end })};window.VOICE=${JSON.stringify(VOICES[mission]())}`;
  return PLAYER.replace('/*DATA*/', () => data);
}
