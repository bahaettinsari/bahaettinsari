// Run: node tests/check_minijob.js
const assert = require('assert');
const { MINIJOB, parseDe, maxHours, monthlyPay } = require('../assets/minijob.js');
assert.equal(MINIJOB.limit, Math.ceil(MINIJOB.wage * 130 / 3)); // gesetzliche Formel
assert.equal(parseDe('14,60 €'), 14.6);
assert.equal(parseDe('15.5'), 15.5);
for (const bad of ['', 'abc', '-5', '1.234,50']) assert(Number.isNaN(parseDe(bad)), bad);
assert(Math.abs(maxHours(14.6).month - 43.356) < .001);
assert(monthlyPay(14.6, 10) <= MINIJOB.limit); // 10 Wochenstunden zum Mindestlohn müssen passen
assert(monthlyPay(14.6, 11) > MINIJOB.limit);
console.log('OK minijob');
