/**
 * Tests for the collision functions. They need no canvas.
 * Owner: Deseree Dzigbordi Horgle
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circleRect, collisionSide, paddleBounce, rectsOverlap } from '../src/collision.js';

/** A brick-sized rectangle: 54 x 20 with its top-left corner at (100, 100). */
const rect = { x: 100, y: 100, w: 54, h: 20 };
/** A 100-pixel-wide paddle from x = 100 to x = 200. */
const paddleRect = { x: 100, y: 560, w: 100, h: 14 };
/** 60 degrees in radians. */
const MAX_ANGLE = (60 * Math.PI) / 180;

/**
 * Convert radians to degrees.
 * @param {number} rad Angle in radians.
 * @returns {number}
 */
function toDegrees(rad) {
  return (rad * 180) / Math.PI;
}

test('circleRect: a circle touching the side is a hit', () => {
  assert.equal(circleRect(95, 110, 7, rect), true);
});

test('circleRect: a circle just clear of a corner is a miss', () => {
  assert.equal(circleRect(94, 94, 7, rect), false);
});

test('circleRect: a circle inside the rectangle is a hit', () => {
  assert.equal(circleRect(127, 110, 7, rect), true);
});

test('collisionSide: a hit from above is on the y axis and pushes up', () => {
  const side = collisionSide(127, 95, 7, rect);
  assert.equal(side.axis, 'y');
  assert.ok(side.push < 0);
});

test('collisionSide: a hit from the left is on the x axis and pushes left', () => {
  const side = collisionSide(95, 110, 7, rect);
  assert.equal(side.axis, 'x');
  assert.ok(side.push < 0);
});

test('collisionSide: no touch gives null', () => {
  assert.equal(collisionSide(0, 0, 7, rect), null);
});

test('paddleBounce: the centre sends the ball straight up', () => {
  const bounce = paddleBounce(150, paddleRect, 320, MAX_ANGLE);
  assert.ok(Math.abs(bounce.vx) < 1e-9);
  assert.equal(bounce.vy, -320);
  assert.equal(bounce.hit, 0);
});

test('Scenario 1: the left edge sends the ball about 60 degrees left', () => {
  const bounce = paddleBounce(100, paddleRect, 320, MAX_ANGLE);
  assert.ok(bounce.vx < 0);
  assert.ok(Math.abs(toDegrees(Math.atan2(-bounce.vx, -bounce.vy)) - 60) < 0.01);
});

test('paddleBounce: a hit past the edge is clamped to the edge', () => {
  const bounce = paddleBounce(80, paddleRect, 320, MAX_ANGLE);
  assert.equal(bounce.hit, -1);
});

test('paddleBounce: the speed stays the same', () => {
  const bounce = paddleBounce(130, paddleRect, 320, MAX_ANGLE);
  assert.ok(Math.abs(Math.hypot(bounce.vx, bounce.vy) - 320) < 1e-9);
});

test('rectsOverlap: overlapping and separate rectangles', () => {
  assert.equal(rectsOverlap(rect, { x: 150, y: 110, w: 20, h: 20 }), true);
  assert.equal(rectsOverlap(rect, { x: 154, y: 100, w: 20, h: 20 }), false);
});
