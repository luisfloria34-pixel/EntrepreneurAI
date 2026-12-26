// Four looks to choose from. Everything navy in the app goes through tone(); silver, text and warnings stay the same in every look.
export const LOOKS = ['navy', 'black', 'ruby', 'emerald'] as const;
export type Look = (typeof LOOKS)[number];
export const LOOK_NAMES: Record<Look, string> = { navy: 'Navy', black: 'Black', ruby: 'Ruby', emerald: 'Emerald' };
// hue in degrees (null = keep), saturation and lightness factors
const SHIFT: Record<Look, { hue: number | null; sat: number; light: number }> = {
  navy: { hue: null, sat: 1, light: 1 }, black: { hue: null, sat: 0.1, light: 0.85 },
  ruby: { hue: 350, sat: 1, light: 0.95 }, emerald: { hue: 160, sat: 1, light: 0.85 },
};
export const BG: Record<Look, number> = {
  navy: require('../assets/bg.jpg'), black: require('../assets/bg-black.jpg'), ruby: require('../assets/bg-ruby.jpg'), emerald: require('../assets/bg-emerald.jpg'),
};

export function shift(color: string, look: Look): string {
  const { hue, sat, light } = SHIFT[look];
  if (look === 'navy') return color;
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  const [r, g, b, a] = hex ? [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1) : color.match(/[\d.]+/g)!.map(Number);
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, d = max - min, l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = hue ?? (d ? 225 : 0);
  const S = Math.min(1, s * sat), L = l * light, c = (1 - Math.abs(2 * L - 1)) * S, m = L - c / 2;
  const f = (n: number) => { const k = (n + h / 60) % 6; return Math.round((m + c * (1 - Math.max(0, Math.min(1, k, 4 - k)))) * 255); };
  return `rgba(${f(5)},${f(3)},${f(1)},${a})`;
}

let now: Look = 'navy';
let cache = new Map<string, string>();
const wait: (() => void)[] = [];
export const look = () => now;
/** The navy design colour in the look that is switched on */
export function tone(color: string): string {
  let c = cache.get(color);
  if (!c) cache.set(color, (c = shift(color, now)));
  return c;
}
export const onLook = (f: () => void) => { wait.push(f); };
export function setLook(l: Look) {
  if (l === now || !LOOKS.includes(l)) return;
  now = l; cache = new Map();
  wait.forEach((f) => f());
}
