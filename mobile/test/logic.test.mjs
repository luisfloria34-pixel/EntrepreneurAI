import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { addDays, addMonths, dueReviews, nextReview, courseMissions, goalStats, matchModel, MODELS, nextStreak, liveStreak } from '../src/lib/logic.ts';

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
  assert.equal(ids.size, 7 + 6 * MODELS.length + 6);
  for (const l of ['de', 'en', 'fr', 'es', 'pt']) {
    const c = JSON.parse(fs.readFileSync(new URL(`../src/content/${l}.json`, import.meta.url)));
    for (const m of [...MODELS, 'X']) assert.equal(c[m].length, 7);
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

test('spaced repetition', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.deepEqual(dueReviews([1, 2, 3], { 1: '2026-12-22', 2: '2026-12-23' }, { 3: [2, '2026-12-30'] }, '2026-12-23'), [1]);
  assert.deepEqual(nextReview(undefined, true, '2026-12-23'), [1, '2026-12-26']);
  assert.deepEqual(nextReview([4, '2026-12-23'], true, '2026-12-23'), [4, '2027-01-22']);
  assert.deepEqual(nextReview([3, '2026-12-23'], false, '2026-12-23'), [0, '2026-12-24']);
});
test('videos: every mission is filmed and every line has a voice', () => {
  const src = new URL('../video-src/', import.meta.url);
  const lines = JSON.parse(execFileSync('node', ['lines.js'], { cwd: src }));
  const ids = [0, ...new Set(MODELS.flatMap(courseMissions))].sort((a, b) => a - b);
  assert.deepEqual(Object.keys(lines).map(Number).sort((a, b) => a - b), ids);
  for (const [id, texts] of Object.entries(lines)) {
    const voice = JSON.parse(readFileSync(new URL(`../assets/voice/${id}.voice`, import.meta.url), 'utf8'));
    for (const t of texts) assert.ok(voice[t]?.length > 1000, `${id}: ${t}`);
  }
});

test('amounts are read the way people type them', async () => {
  const { parseAmount } = await import('../src/lib/logic.ts');
  for (const [text, n] of [['3,50', 3.5], ['3.50', 3.5], ['3,50 €', 3.5], ['1.000,50', 1000.5], ['1,000.50', 1000.5], ['1.000', 1000], ['120.000', 120000], ['1.000.000', 1000000], ['0,125', 0.125], ['0.5', 0.5], ['12', 12], ['', 0], ['abc', 0], [',5', 0.5], ['3,', 3]]) assert.equal(parseAmount(text), n, text);
});

test('a missing connection is told apart from a refusal', async () => {
  const { isOffline } = await import('../src/lib/logic.ts');
  assert.ok(isOffline({ message: 'TypeError: Network request failed', code: '' }));
  assert.ok(isOffline({ name: 'AuthRetryableFetchError', status: 0 }));
  assert.ok(isOffline({ message: 'AbortError: Aborted' }));
  assert.ok(!isOffline({ message: 'bad_day', code: 'P0001' }));
  assert.ok(!isOffline(null));
});
