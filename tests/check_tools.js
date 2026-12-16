// Run: node tests/check_tools.js
const assert = require('assert');
const t = require('../assets/tools.js');
const near = (a, b) => assert(Math.abs(a - b) < .005, `${a} != ${b}`);
near(t.toMonth(14.6, 40), 2530.67); near(t.toHour(2530.67, 40), 14.6);
near(t.grade(4, 2, 4), 1); near(t.grade(4, 2, 2), 4); near(t.grade(100, 60, 80), 2.5);
near(t.grade(1, 4, 2.3), 2.3); // deutsche Skala bleibt gleich
assert(Number.isNaN(t.grade(4, 2, 1.5))); assert(Number.isNaN(t.grade(4, 4, 4))); assert(Number.isNaN(t.grade(4, 2, NaN)));
assert.deepEqual(t.isoWeek(2027, 1, 1), { year: 2026, week: 53 });
assert.deepEqual(t.isoWeek(2027, 1, 4), { year: 2027, week: 1 });
assert.deepEqual(t.isoWeek(2027, 12, 31), { year: 2027, week: 52 });
assert.deepEqual(t.isoWeek(2024, 12, 30), { year: 2025, week: 1 });
const a = t.ads({ cost: 500, imp: 100000, clicks: 1000, conv: 50, rev: 2000 });
near(a.cpm, 5); near(a.ctr, 1); near(a.cpc, .5); near(a.cr, 5); near(a.cpa, 10); near(a.roas, 4);
assert(Number.isNaN(t.ads({ cost: 5, imp: 0, clicks: 0, conv: NaN, rev: 1 }).cpm));
assert.deepEqual(t.countText('Hallo Welt 👋'), { chars: 12, bare: 10, words: 2 });
assert.equal(t.countText('').words, 0);
assert.equal(t.utm('beispiel.de/seite?x=1', { source: 'Instagram', medium: 'social', campaign: 'Mutter Tag' }), 'https://beispiel.de/seite?x=1&utm_source=instagram&utm_medium=social&utm_campaign=mutter-tag');
for (const bad of ['', 'javascript://x.de', 'abc']) assert.equal(t.utm(bad, {}), '', bad);
console.log('OK tools');
