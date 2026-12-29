/**
 * Tests for scoring. Run with: npm test
 * Owner: Josephine Enyonam Kpotosu
 * @module score.test
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Score } from '../src/score.js';

/** A tiny stand-in for the real event bus, so the test needs no game. */
function fakeBus() {
  const handlers = {};
  return {
    on(name, handler) {
      (handlers[name] ??= []).push(handler);
    },
    emit(name, detail) {
      (handlers[name] ?? []).forEach((handler) => handler(detail));
    },
  };
}

/** Make a fresh bus and score for each test. */
function setUp() {
  const bus = fakeBus();
  const score = new Score(bus);
  return { bus, score };
}

test('score starts at zero', () => {
  const { score } = setUp();
  assert.equal(score.value, 0);
});

test('destroyed bricks add their points', () => {
  const { bus, score } = setUp();
  bus.emit('brickDestroyed', { points: 10 });
  bus.emit('brickDestroyed', { points: 30 });
  assert.equal(score.value, 40);
});

test('an explosion adds 250 (Scenario 1)', () => {
  const { bus, score } = setUp();
  bus.emit('explosion', { points: 250 });
  assert.equal(score.value, 250);
});

test('a collected power-up adds 50', () => {
  const { bus, score } = setUp();
  bus.emit('powerUpCollected', { kind: 'anyKind' });
  assert.equal(score.value, 50);
});

test('hitting a brick without breaking it adds nothing', () => {
  const { bus, score } = setUp();
  bus.emit('brickHit', {});
  assert.equal(score.value, 0);
});

test('bad point values are ignored', () => {
  const { score } = setUp();
  for (const bad of [undefined, NaN, Infinity, -10, '10']) {
    score.add(bad);
  }
  assert.equal(score.value, 0);
});

test('reset puts the score back to zero', () => {
  const { score } = setUp();
  score.add(100);
  score.reset();
  assert.equal(score.value, 0);
});