/**
 * Tests for the Paddle.
 * Owner: Nora Asiedu Boateng
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Paddle } from '../src/entities/Paddle.js';

/**
 * Make a 100 x 14 paddle with speed 400 in an 800-pixel-wide world.
 * @param {number} x Left edge.
 * @returns {Paddle}
 */
function makePaddle(x) {
  return new Paddle(x, 560, 100, 14, 400, 800);
}

test('Paddle: follows its direction', () => {
  const paddle = makePaddle(300);
  paddle.direction = 1;
  paddle.update(0.5);
  assert.equal(paddle.x, 500);
  paddle.direction = -1;
  paddle.update(0.25);
  assert.equal(paddle.x, 400);
  paddle.direction = 0;
  paddle.update(1);
  assert.equal(paddle.x, 400);
});

test('Paddle: update stops at both walls', () => {
  const paddle = makePaddle(300);
  paddle.direction = -1;
  paddle.update(10);
  assert.equal(paddle.x, 0);
  paddle.direction = 1;
  paddle.update(10);
  assert.equal(paddle.x, 700);
});

test('Paddle: moveTo centres the paddle and stops at both walls', () => {
  const paddle = makePaddle(300);
  paddle.moveTo(200);
  assert.equal(paddle.x, 150);
  paddle.moveTo(-50);
  assert.equal(paddle.x, 0);
  paddle.moveTo(900);
  assert.equal(paddle.x, 700);
});

test('Paddle: a widened paddle is pushed back inside on update', () => {
  const paddle = makePaddle(700);
  paddle.w = 160;
  paddle.update(0);
  assert.equal(paddle.x, 640);
});

test('Paddle: rect and draw use the current position and size', () => {
  const paddle = makePaddle(300);
  assert.deepEqual(paddle.rect, { x: 300, y: 560, w: 100, h: 14 });
  const calls = [];
  paddle.draw({ fillRect: (...args) => calls.push(args) }); // stub canvas
  assert.deepEqual(calls, [[300, 560, 100, 14]]);
});
