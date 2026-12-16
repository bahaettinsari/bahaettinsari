// Run: node tests/check_snippet.js
const assert = require('assert');
const { cutSnippet } = require('../assets/snippet.js');
const w = t => [...t].length;
assert.equal(cutSnippet('kurz  genug', 20, w), 'kurz genug');
assert.equal(cutSnippet('eins zwei drei', 14, w), 'eins zwei drei');
assert.equal(cutSnippet('eins zwei drei', 11, w), 'eins zwei …');
assert.equal(cutSnippet('Donaudampfschiff', 6, w), 'Dona …');
assert.equal(cutSnippet('', 10, w), '');
console.log('OK snippet');
