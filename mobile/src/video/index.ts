import type { Model } from '../lib/logic';
import { RESELLING_DE } from './reselling.de';
import type { Video } from './types';

// Add more courses or languages here; lessons without a video stay text lessons.
const VIDEOS: Partial<Record<Model, Partial<Record<string, Record<number, Video>>>>> = { R: { de: RESELLING_DE } };

export const videoFor = (model: Model, lang: string, mission: number): Video | null => VIDEOS[model]?.[lang]?.[mission] ?? null;
