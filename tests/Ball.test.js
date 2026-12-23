/**
 * Tests for the Ball. They use Nora's real Paddle, bricks and grid,
 * and a stub event bus, so they need neither the canvas nor engine.js.
 * Owner: Deseree Dzigbordi Horgle
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ball } from '../src/entities/Ball.js';
import { Paddle } from '../src/entities/Paddle.js';
import { BrickGrid } from '../src/entities/BrickGrid.js';
import { NormalBrick } from '../src/entities/Brick.js';

/** 60 degrees in radians. */
const MAX_ANGLE = (60 * Math.PI) / 180;

/**
 * Stub for the event bus in engine.js: records every event sent.
 * @returns {{events: object[], emit: Function}}
 */
function makeStubBus() {
  const events = [];
  return { events, emit: (name, detail) => events.push({ name, detail }) };
}

/**
 * Make an 800 x 600 world with a 100 x 14 paddle at x = 350 and an optional grid.
 * @param {BrickGrid} [grid] Bricks in the world.
 * @returns {{ball: Ball, paddle: Paddle, bus: object}}
 */
function makeWorld(grid = new BrickGrid()) {
  const bus = makeStubBus();
  const paddle = new Paddle(350, 560, 100, 14, 400, 800);
  const ball = new Ball(0, 0, 7, 320, MAX_ANGLE, { width: 800, height: 600, paddle, bus, grid });
  return { ball, paddle, bus };
}

test('Ball: before launch it sits on the middle of the paddle', () => {
  const { ball, paddle } = makeWorld();
  paddle.moveTo(200);
  ball.update(1 / 120);
  assert.equal(ball.x, 200);
  assert.equal(ball.y, 560 - 7);
});

test('Ball: launch sends it straight up at its speed', () => {
  const { ball } = makeWorld();
  ball.launch();
  assert.equal(ball.vx, 0);
  assert.equal(ball.vy, -320);
});

test('Ball: bounces off the left wall and sends wallHit', () => {
  const { ball, bus } = makeWorld();
  ball.launched = true;
  ball.x = 10;
  ball.y = 300;
  ball.vx = -320;
  ball.vy = 0;
  ball.update(0.05);
  assert.ok(ball.vx > 0);
  assert.deepEqual(bus.events[0], { name: 'wallHit', detail: { side: 'left' } });
});

test('Ball: falling below the bottom takes it out of play', () => {
  const { ball } = makeWorld();
  ball.launched = true;
  ball.x = 100;
  ball.y = 595;
  ball.vx = 0;
  ball.vy = 320;
  ball.update(0.1);
  assert.equal(ball.active, false);
});

test('Scenario 1: landing on the left edge of the paddle sends the ball 60 degrees left', () => {
  const { ball, bus } = makeWorld();
  ball.launched = true;
  ball.x = 350;
  ball.y = 550;
  ball.vx = 0;
  ball.vy = 320;
  ball.update(1 / 60);
  const angle = (Math.atan2(-ball.vx, -ball.vy) * 180) / Math.PI;
  assert.ok(Math.abs(angle - 60) < 0.01);
  assert.equal(bus.events.at(-1).name, 'paddleHit');
  assert.equal(bus.events.at(-1).detail.hitPos, -1);
});

test('Ball: a fast ball cannot tunnel through a brick in one big step', () => {
  const grid = new BrickGrid();
  const brick = new NormalBrick(100, 100, 54, 20, 0, 0);
  grid.add(brick);
  const { ball } = makeWorld(grid);
  ball.launched = true;
  ball.x = 127;
  ball.y = 180; // 60 px below the brick
  ball.vx = 0;
  ball.vy = -600;
  ball.update(0.1); // 60 px in one call: would skip a 20 px brick without sub-steps
  assert.equal(brick.active, false);
  assert.ok(ball.vy > 0, 'ball should bounce back down');
});

test('Ball: draw paints a circle at its centre', () => {
  const { ball } = makeWorld();
  ball.x = 40;
  ball.y = 50;
  const calls = [];
  const ctx = {
    beginPath: () => calls.push('beginPath'),
    arc: (...args) => calls.push(['arc', ...args]),
    fill: () => calls.push('fill'),
  };
  ball.draw(ctx);
  assert.deepEqual(calls[1], ['arc', 40, 50, 7, 0, Math.PI * 2]);
});
