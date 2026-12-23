import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { matchModel, nextStreak, liveStreak } from '../src/lib/logic.ts';

const W = JSON.parse(fs.readFileSync(new URL('../src/lib/weights.json', import.meta.url)));
const load = (l) => JSON.parse(fs.readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url)));

test('matching', () => {
  assert.equal(matchModel([0, 0, 0, 0, 0, 2, 0], W), 'L');
  assert.equal(matchModel([2, 2, 2, 0, 1, 0, 2], W), 'C');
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
