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

test('videos: every reselling mission, answers differ, prices reachable', async () => {
  const { RESELLING_DE: v } = await import('../src/video/reselling.de.ts');
  assert.deepEqual(Object.keys(v).map(Number), courseMissions('R'));
  for (const steps of Object.values(v)) {
    assert.ok(steps.some((s) => s[0] === 'ask'));
    for (const s of steps) {
      if (s[0] === 'ask') assert.equal(new Set(s.slice(2, 5)).size, 3);
      if (s[0] === 'price') assert.ok(s[2] <= s[5] && s[5] <= s[6] && s[6] <= s[3] && !(s[4] >= s[5] && s[4] <= s[6]));
    }
  }
});
