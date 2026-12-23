import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { addMonths, courseMissions, goalStats, matchModel, MODELS, nextStreak, liveStreak } from '../src/lib/logic.ts';

const W = JSON.parse(fs.readFileSync(new URL('../src/lib/weights.json', import.meta.url)));
const load = (l) => JSON.parse(fs.readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url)));

test('all 10 models can be matched', () => {
  const found = new Set();
  const walk = (a) => a.length === W.length - 1 ? found.add(matchModel([...a, 1], W)) : W[a.length].forEach((_, j) => walk([...a, j]));
  walk([]);
  assert.equal(found.size, MODELS.length);
});
test('courses have unique missions', () => {
  const ids = new Set(MODELS.flatMap(courseMissions));
  assert.equal(ids.size, 7 + 6 * MODELS.length);
  for (const l of ['de', 'en', 'fr', 'es', 'pt']) {
    const c = JSON.parse(fs.readFileSync(new URL(`../src/content/${l}.json`, import.meta.url)));
    for (const m of MODELS) assert.equal(c[m].length, 7);
  }
});
test('goal arithmetic', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-12-23', 12), '2027-12-23');
  const s = goalStats({ text: 'x', start: '2026-12-23', end: '2027-12-23', amount: 120000 }, 30000, '2026-12-23');
  assert.deepEqual(s, { daysLeft: 365, perMonth: 7500, percent: 25 });
});
test('streak', () => {
  assert.equal(nextStreak(0, null, '2026-12-23'), 1);
  assert.equal(nextStreak(4, '2026-12-31', '2027-01-01'), 5);
  assert.equal(nextStreak(4, '2026-12-20', '2026-12-23'), 1);
  assert.equal(liveStreak(4, '2026-12-20', '2026-12-23'), 0);
});
test('all languages complete', () => {
  const keys = Object.keys(load('de')).sort();
  for (const l of ['en', 'fr', 'es', 'pt']) assert.deepEqual(Object.keys(load(l)).sort(), keys);
  W.forEach((q, i) => q.forEach((_, j) => assert.ok(load('de')[`q${i}a${j}`])));
});

test('videos: every reselling mission is filmed and every line has a voice', () => {
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const lines = JSON.parse(execFileSync('node', ['lines.js'], { cwd: new URL('../video-src/', import.meta.url) }));
  assert.deepEqual(Object.keys(lines).map(Number), courseMissions('R'));
  for (const [id, texts] of Object.entries(lines)) {
    const voice = JSON.parse(read(`../src/video/voice/${id}.json`));
    for (const t of texts) assert.ok(voice[t]?.length > 1000, `${id}: ${t}`);
  }
});
