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
test('videos: every mission has a film in German and English, all spoken parts and captions in five languages', () => {
  const ids = [0, ...new Set(MODELS.flatMap((m) => courseMissions(m)))];
  assert.equal(ids.length, 74);
  for (const id of ids) for (const lang of ['de', 'en']) {
    const f = JSON.parse(readFileSync(new URL(`../assets/voice-clean/${id}.${lang}.voice`, import.meta.url), 'utf8'));
    assert.ok(f.track.length > 20000, `${id}.${lang}: track`);
    for (const [name, task] of Object.entries(f.tasks)) {
      for (const k of ['q', 'tip', 'low', 'why']) if (task[k]) assert.ok(f.clips[task[k]]?.length > 1000, `${id}.${lang}.${name}.${k}`);
      if (task.wrong) assert.equal(new Set([task.right, ...task.wrong]).size, 3, `${id}.${lang}.${name}: options`);
    }
    for (const sub of ['de', 'en', 'fr', 'es', 'pt'].filter((l) => l !== lang)) {
      assert.deepEqual(Object.keys(f.subs[sub].lines), f.lines.map((l) => l[0]), `${id}.${lang}: ${sub}`);
      assert.deepEqual(Object.keys(f.subs[sub].tasks), Object.keys(f.tasks), `${id}.${lang}: ${sub}`);
    }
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

test('films first, then the exam, then the next chapter', async () => {
  const { nextStep, chapterMissions, examKey, stepsDone, STEPS, mayOpen, MODELS } = await import('../src/lib/logic.ts');
  for (const m of MODELS) {
    const done = [], exams = {}, order = [];
    for (let i = 0; i < 40; i++) {
      const s = nextStep(m, done, exams);
      if (!s) break;
      order.push(s.kind === 'exam' ? `E${s.ch}` : s.ch);
      if (s.kind === 'exam') exams[examKey(m, s.ch)] = ['2026-01-01', 8]; else done.push(s.id);
    }
    assert.equal(order.join(''), `${'1'.repeat(7)}E1${'2'.repeat(6)}E2${'3'.repeat(6)}E3`);
    assert.equal(stepsDone(m, done, exams), STEPS);
  }
  assert.deepEqual(nextStep('S', chapterMissions('S', 1), {}), { kind: 'exam', ch: 1 });
  assert.ok(mayOpen(null, 1, true) && !mayOpen(null, 2, true) && mayOpen('plus', 2, true) && !mayOpen('plus', 2, false) && mayOpen('pro', 2, false));
});

test('reminders: they teach, two a day at most, and stop after 5 days', async () => {
  const { planned } = await import('../src/lib/logic.ts');
  const t = (k) => ({ notifNext: '{v}', tipT: '{c}', tipB: '{r} {v}', notifStreakT: '{n}', notifBody: '{g} {n}' })[k] ?? k;
  const at = (h) => new Date(2026, 11, 26, h, 0);
  const base = { goal: null, hour: 18, lastDay: '2026-12-26', streak: 3, next: 'Video', coach: 'Max', tips: ['A', 'B', 'C'], t };
  const done = planned(base, at(12));
  assert.equal(done.length, 6); // 27 to 30, the goodbye on the 31st, one streak warning
  assert.equal(done[0].date.getDate(), 27);
  assert.equal(done[0].title, 'Max');
  assert.equal(new Set(done.slice(0, 3).map((n) => n.body)).size, 3); // another sentence every day
  assert.equal(done[4].body, 'quietB');
  assert.deepEqual([done.at(-1).date.getDate(), done.at(-1).date.getHours()], [27, 20]);
  assert.equal(planned({ ...base, shields: 1 }, at(12)).at(-1).date.getDate(), 28); // a shield covers the 27th
  const open = planned({ ...base, lastDay: '2026-12-25' }, at(12));
  assert.equal(open[0].date.getDate(), 26);
  assert.equal(open.at(-1).date.getDate(), 26);
  assert.equal(planned({ ...base, hour: null }, at(12)).length, 0);
  assert.equal(planned({ ...base, lastDay: '2026-12-20' }, at(19)).length, 5); // broken streak: no warning
  assert.match(planned({ ...base, goal: { text: 'Porsche', start: '2026-12-01', end: '2026-12-31', amount: 0 } }, at(12))[0].body, /^Porsche \d$/);
  const due = planned({ ...base, lastDay: '2026-12-25', due: { day: '2026-12-26', title: 'X' } }, at(12)).filter((n) => n.date.getDate() === 26);
  assert.deepEqual(due.map((n) => n.title), ['dueT']); // the task of tonight says it all
  for (const hour of [8, 12, 18]) for (const day of [26, 27, 28]) assert.ok(planned({ ...base, hour, lastDay: '2026-12-25', due: { day: '2026-12-26', title: 'X' } }, at(7)).filter((n) => n.date.getDate() === day).length <= 2);
});

test('flame: a missed day costs a shield, day 7 brings one', async () => {
  const { moveFlame, liveStreak, flameDay, lastChance } = await import('../src/lib/logic.ts');
  let x = { streak: 0, lastDay: null, shields: 1, frozen: [] };
  for (const d of ['2026-01-01', '2026-01-02', '2026-01-02']) x = moveFlame(x, d);
  assert.deepEqual([x.streak, x.shields], [2, 1]);
  assert.equal(liveStreak(x.streak, x.lastDay, '2026-01-04', x.shields), 2);
  assert.equal(liveStreak(x.streak, x.lastDay, '2026-01-05', x.shields), 0);
  assert.equal(lastChance(x.lastDay, '2026-01-03', 1), false);
  assert.equal(lastChance(x.lastDay, '2026-01-04', 1), true);
  x = moveFlame(x, '2026-01-04');
  assert.deepEqual([x.streak, x.shields, x.frozen], [3, 0, ['2026-01-03']]);
  assert.deepEqual(['2025-12-31', '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05'].map((d) => flameDay(x, d)), [null, 'done', 'done', 'saved', 'done', null]);
  x = moveFlame(x, '2026-01-06');
  assert.deepEqual([x.streak, x.shields, x.frozen], [1, 0, []]);
  for (let i = 7; i <= 12; i++) x = moveFlame(x, `2026-01-${String(i).padStart(2, '0')}`);
  assert.deepEqual([x.streak, x.shields], [7, 1]);
});

test('flame: 7 days and exam 1 give 30 percent, 30 days give 50, a broken streak nothing', async () => {
  const { streakDeal, nextTier, stepsToCert, running, daysUntil, chapterMissions, planned, coachLine, nextStep } = await import('../src/lib/logic.ts');
  const now = new Date('2026-12-26T12:00:00Z'), ex = { 1: ['2026-12-26', 9] };
  assert.deepEqual([streakDeal(6, ex), streakDeal(7, {}), streakDeal(7, ex), streakDeal(29, ex), streakDeal(30, {}), streakDeal(0, ex)], [0, 0, 30, 30, 50, 0]);
  assert.deepEqual(nextTier(3, {}), { off: 30, left: 4 });
  assert.deepEqual(nextTier(9, {}), { off: 30, left: 0 }); // only the exam is missing
  assert.deepEqual(nextTier(9, ex), { off: 50, left: 21 });
  assert.equal(nextTier(30, ex), null);
  const ch1 = chapterMissions('S', 1);
  assert.deepEqual(stepsToCert('S', [1, 2], {}), { ch: 1, left: 6 });
  assert.deepEqual(stepsToCert('S', ch1, {}), { ch: 1, left: 1 });
  assert.deepEqual(stepsToCert('S', ch1, ex), { ch: 2, left: 7 });
  assert.equal(stepsToCert('S', ch1, { ...ex, '2S': ['x', 8], 3: ['x', 8] }), null);
  // a training keeps the flame, the coach still asks for the task
  assert.equal(coachLine({ step: nextStep('S', [1], {}), done: 1, streak: 3, lastDay: '2026-12-26', hasGoal: false, proof: false }, new Date(2026, 11, 26, 21)).key, 'cl_go');
  assert.ok(running('2026-12-28T12:00:00Z', +now) && !running('2026-12-26T12:00:00Z', +now) && !running(null));
  assert.equal(daysUntil('2026-12-29T12:00:00Z', +now), 3);
  const plan = planned({ goal: null, hour: null, lastDay: null, streak: 0, next: '', t: (k) => k }, now);
  assert.equal(plan.length, 0);
  const soon = planned({ trialEnd: '2026-12-29T12:00:00Z', goal: null, hour: 18, lastDay: null, streak: 0, next: '', t: (k) => k }, now);
  assert.equal(soon.at(-1).date.toISOString(), '2026-12-28T12:00:00.000Z');
});

test('own numbers: profit, break-even, customer cost and the biggest lever', async () => {
  const { bizStats, nextStep, stepsDone } = await import('../src/lib/logic.ts');
  const b = { price: 40, cost: 16, hours: 1, sales: 50, fixed: 600, ads: 0, buys: 1 };
  const s = bizStats(b);
  assert.deepEqual([s.unit, s.profit, s.breakEven, s.missing, s.margin, s.perHour, s.cac], [24, 600, 25, 0, 60, 12, null]);
  assert.deepEqual(s.lever, { kind: 'price', gain: 200 });
  assert.equal(bizStats({ ...b, cost: 20 }).mayLose, 16); // the same answer as in the business case
  assert.equal(bizStats({ ...b, sales: 10 }).missing, 15);
  assert.equal(bizStats({ ...b, cost: 45 }).breakEven, null);
  const ads = bizStats({ ...b, price: 40, cost: 20, sales: 30, ads: 300, buys: 3 });
  assert.deepEqual([ads.cac, ads.worth], [30, 60]);
  // whoever passes the exam first skips the films of that chapter
  assert.equal(nextStep('S', [], { 1: ['x', 9] }).ch, 2);
  assert.equal(stepsDone('S', [], { 1: ['x', 9] }), 8);
  const c = JSON.parse(fs.readFileSync(new URL('../src/content/cases.json', import.meta.url)));
  for (const l of ['de', 'en', 'fr', 'es', 'pt']) { assert.equal(c[l].length, c.de.length); c[l].forEach((x) => assert.equal(x.length, 9)); }
});

test('store events: refund ends the plan, cancelling does not, old events are ignored', async () => {
  const { decide } = await import('../supabase/functions/revenuecat-webhook/decide.ts');
  const now = Date.parse('2027-01-10T12:00:00Z'), end = Date.parse('2028-01-01T00:00:00Z');
  const iso = (n) => new Date(n).toISOString();
  const e = (type, x = {}) => ({ type, entitlement_ids: ['plus'], expiration_at_ms: end, event_timestamp_ms: now, ...x });
  const plus = { plan: 'plus', expires_at: iso(end), updated_at: iso(now - 1000) };
  assert.equal(decide(e('INITIAL_PURCHASE'), null).expires_at, iso(end));
  assert.equal(decide(e('CANCELLATION', { cancel_reason: 'UNSUBSCRIBE' }), plus).expires_at, iso(end));
  assert.equal(decide(e('CANCELLATION', { cancel_reason: 'CUSTOMER_SUPPORT' }), plus).expires_at, iso(now));
  assert.equal(decide(e('REFUND_REVERSED'), { ...plus, expires_at: iso(now - 500) }).expires_at, iso(end));
  assert.equal(decide(e('EXPIRATION', { event_timestamp_ms: now - 5000, expiration_at_ms: now - 5000 }), plus), null);
  assert.equal(decide(e('EXPIRATION', { expiration_at_ms: now }), { ...plus, plan: 'pro' }), null);
  assert.equal(decide(e('INITIAL_PURCHASE', { entitlement_ids: ['pro'] }), plus).plan, 'pro');
  assert.equal(decide(e('PRODUCT_CHANGE'), plus), null);
});

test('the coach notices the day: first task, proof, streak in danger, coming back, exam', async () => {
  const { coachLine, nextStep, chapterMissions } = await import('../src/lib/logic.ts');
  const at = (h, d = 26) => new Date(2026, 11, d, h);
  const film = nextStep('S', [1], {}), base = { step: film, done: 1, streak: 3, lastDay: '2026-12-25', hasGoal: true };
  const key = (x, now) => coachLine({ ...base, ...x }, now).key;
  assert.equal(key({ done: 0, streak: 0, lastDay: null }, at(9)), 'cl_first');
  assert.equal(key({ lastDay: '2026-12-26' }, at(21)), 'cl_done');
  assert.equal(key({}, at(19)), 'cl_risk');
  assert.equal(key({ lastDay: '2026-12-20' }, at(19)), 'cl_back');
  assert.equal(key({ step: nextStep('S', chapterMissions('S', 1), {}) }, at(9)), 'cl_exam');
  assert.equal(key({ step: { kind: 'exam', ch: 1 }, lastDay: '2026-12-26' }, at(9)), 'cl_exam'); // the exam is open right away
  assert.equal(key({}, at(9)), 'cl_go');
  assert.equal(key({ lastDay: '2026-12-26' }, at(9, 27)), 'cl_goal');
  assert.equal(key({ step: null }, at(9)), 'cl_all');
});

test('film language', async () => {
  const { filmLang } = await import('../src/video/lang.ts');
  assert.deepEqual(filmLang(null, 'de'), { lang: 'de', captions: false });
  assert.deepEqual(filmLang(null, 'fr'), { lang: 'fr', captions: true });
  assert.deepEqual(filmLang('off', 'fr'), { lang: 'fr', captions: false });
  assert.deepEqual(filmLang('en:0', 'de'), { lang: 'en', captions: false });
  assert.deepEqual(filmLang('es', 'de'), { lang: 'es', captions: true });
});

test('one lesson a day, the task comes first', async () => {
  const { gate, openTask, leftToday, planned, coachLine, chapterMissions } = await import('../src/lib/logic.ts');
  const x = { course: 'S', done: [1], exams: {}, proofs: { 1: '2026-12-26' }, due: null }, day = '2026-12-27';
  assert.equal(gate(2, x, day), 'open');
  assert.equal(gate(1, x, day), 'open');
  assert.equal(gate(3, x, day), 'later');
  assert.equal(gate(0, x, day), 'open');
  const busy = { ...x, due: { id: 2, day } };
  assert.equal(gate(2, busy, day), 'open');
  assert.equal(gate(3, busy, day), 'task');
  assert.equal(gate(3, { ...busy, done: [1, 2], proofs: { 2: day } }, day), 'tomorrow');
  assert.equal(gate(3, { ...busy, done: [1, 2], proofs: { 2: day } }, '2026-12-28'), 'open');
  assert.equal(openTask({ ...busy, exams: { 1: [day, 9] } }), null); // a passed exam closes the chapter
  assert.equal(gate(5, { ...busy, exams: { 1: [day, 9] } }, day), 'open');
  assert.equal(gate(301, { ...x, done: chapterMissions('S', 1), exams: { 1: [day, 9] }, proofs: {} }, day), 'open');
  assert.deepEqual(leftToday(new Date(2026, 11, 27, 21, 15)), { h: 2, m: 45 });
  const now = new Date(2026, 11, 27, 12), base = { goal: null, hour: 18, lastDay: null, streak: 0, next: 'V', coach: 'Max', tips: [], t: (k) => k };
  assert.ok(planned({ ...base, due: { day, title: 'A' } }, now).some((n) => n.title === 'dueT' && n.date.getHours() === 19));
  assert.ok(!planned({ ...base, due: null }, now).some((n) => n.title === 'dueT'));
  assert.equal(coachLine({ step: null, done: 1, streak: 1, lastDay: null, hasGoal: false, task: true }, now).key, 'cl_due');
});
test('prompt files and programs are complete', async () => {
  const { APPS } = await import('../src/content/apps.ts');
  for (const a of APPS) { assert.equal(a.what.length, 5); assert.match(a.url, /^https:/); }
  const P = JSON.parse(fs.readFileSync(new URL('../src/content/prompts.json', import.meta.url)));
  for (const id in P) for (const l of ['de', 'en', 'fr', 'es', 'pt']) assert.match(P[id][l].text, /^# /);
  for (const m of MODELS) assert.ok(Object.keys(P).some((id) => Math.floor(id / 100) === MODELS.indexOf(m) + 1), m);
});
