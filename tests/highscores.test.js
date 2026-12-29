/**
 * Tests for the high-score table. Run with: npm test
 * Owner: Josephine Enyonam Kpotosu
 * @module highscores.test
 */


import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HighScores, cleanName } from '../src/highscores.js';

/** A pretend localStorage that keeps its data in memory. */
function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}

/** Make a table, plus a function that finishes a game with a score. */
function setUp(storage = fakeStorage()) {
  let gameOver;
  const bus = { on: (name, handler) => { gameOver = handler; } };
  const table = new HighScores(bus, storage);
  const finish = (score) => gameOver({ score, won: false });
  return { table, finish, storage };
}

test('a new table is empty', () => {
  assert.deepEqual(setUp().table.entries, []);
});

test('scores are listed highest first', () => {
  const { table, finish } = setUp();
  finish(100);
  table.submitName('Ama');
  finish(300);
  table.submitName('Kofi');
  assert.deepEqual(table.entries.map((e) => e.name), ['Kofi', 'Ama']);
});

test('only the best 10 are kept', () => {
  const { table, finish } = setUp();
  for (let score = 1; score <= 11; score += 1) {
    finish(score * 10);
    table.submitName('P');
  }
  assert.equal(table.entries.length, 10);
  assert.equal(table.entries.at(-1).score, 20);
  assert.equal(table.qualifies(20), false);
  assert.equal(table.qualifies(21), true);
});

test('a score of zero is not recorded', () => {
  const { table, finish } = setUp();
  finish(0);
  table.submitName('Ama');
  assert.equal(table.entries.length, 0);
});

test('one game can only be saved once', () => {
  const { table, finish } = setUp();
  finish(50);
  table.submitName('Ama');
  table.submitName('Ama');
  assert.equal(table.entries.length, 1);
});


test('the table is still there after a reload', () => {
  const { table, finish, storage } = setUp();
  finish(80);
  table.submitName('Esi');
  assert.deepEqual(setUp(storage).table.entries, [{ name: 'Esi', score: 80 }]);
});

test('damaged saved data gives an empty table', () => {
  for (const bad of ['not json', '{"a":1}', '[null, {"name":5}]']) {
    const storage = { getItem: () => bad, setItem: () => {} };
    assert.deepEqual(setUp(storage).table.entries, []);
  }
});

test('blocked storage does not crash the game', () => {
  const blocked = () => { throw new Error('blocked'); };
  const { table, finish } = setUp({ getItem: blocked, setItem: blocked });
  finish(40);
  table.submitName('Yaw');
  assert.equal(table.entries.length, 1);
});

test('names are trimmed, shortened and never empty', () => {
  assert.equal(cleanName('  Ama  '), 'Ama');
  assert.equal(cleanName('   '), 'Player');
  assert.equal(cleanName(undefined), 'Player');
  assert.equal(cleanName('abcdefghijklmnop'), 'abcdefghijkl');
});