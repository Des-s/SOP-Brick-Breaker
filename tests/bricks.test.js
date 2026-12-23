/**
 * Tests for Entity, Paddle, BrickGrid and the four brick types.
 * Owner: Nora Asiedu Boateng
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Entity } from '../src/entities/Entity.js';
import { Paddle } from '../src/entities/Paddle.js';
import { BrickGrid } from '../src/entities/BrickGrid.js';
import {
  NormalBrick,
  StrongBrick,
  UnbreakableBrick,
  ExplosiveBrick,
} from '../src/entities/Brick.js';

/**
 * Stub for the event bus in engine.js: records every event sent.
 * @returns {{events: object[], emit: Function}}
 */
function makeStubBus() {
  const events = [];
  return { events, emit: (name, detail) => events.push({ name, detail }) };
}

/**
 * Stub for the canvas context: records the name and arguments of each call.
 * @returns {object}
 */
function makeStubCtx() {
  const calls = [];
  return {
    calls,
    beginPath: () => calls.push(['beginPath']),
    arc: (...args) => calls.push(['arc', ...args]),
    fill: () => calls.push(['fill']),
    fillRect: (...args) => calls.push(['fillRect', ...args]),
    strokeRect: (...args) => calls.push(['strokeRect', ...args]),
  };
}

/**
 * Stub for levels.js: build a grid from the letters of the level format.
 * @param {string[]} lines One string per row.
 * @returns {BrickGrid}
 */
function makeGrid(lines) {
  const types = {
    N: NormalBrick,
    S: StrongBrick,
    U: UnbreakableBrick,
    E: ExplosiveBrick,
  };
  const grid = new BrickGrid();
  lines.forEach((line, row) => {
    [...line].forEach((letter, col) => {
      if (letter !== '.') {
        const Type = types[letter];
        grid.add(new Type(col * 58, row * 24, 54, 20, row, col));
      }
    });
  });
  return grid;
}

// ---- Entity ----

test('Entity: starts active and update does nothing', () => {
  const entity = new Entity(5, 6);
  entity.update(1);
  assert.deepEqual([entity.x, entity.y, entity.active], [5, 6, true]);
});

test('Entity: draw must be overridden', () => {
  assert.throws(() => new Entity(0, 0).draw({}), /must implement draw/);
});

// ---- Paddle ----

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

// ---- BrickGrid ----

/**
 * Make a full 3 x 3 grid of normal bricks.
 * @returns {BrickGrid}
 */
function makeFullGrid() {
  const grid = new BrickGrid();
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      grid.add(new NormalBrick(col * 58, row * 24, 54, 20, row, col));
    }
  }
  return grid;
}

test('BrickGrid: get finds a brick, or undefined for an empty cell', () => {
  const grid = makeFullGrid();
  const brick = grid.get(1, 2);
  assert.deepEqual([brick.row, brick.col], [1, 2]);
  assert.equal(grid.get(9, 9), undefined);
});

test('BrickGrid: neighbours are the 8 around the middle and 3 at a corner', () => {
  const grid = makeFullGrid();
  assert.equal(grid.neighbours(1, 1).length, 8);
  assert.equal(grid.neighbours(1, 1).includes(grid.get(1, 1)), false);
  assert.equal(grid.neighbours(0, 0).length, 3);
});

test('BrickGrid: inactive bricks are left out', () => {
  const grid = makeFullGrid();
  grid.get(0, 0).active = false;
  assert.equal(grid.neighbours(1, 1).length, 7);
  assert.equal(grid.activeBricks().length, 8);
});

test('BrickGrid: is cleared when only unbreakable bricks remain', () => {
  const grid = new BrickGrid();
  const normal = new NormalBrick(0, 0, 54, 20, 0, 0);
  grid.add(normal);
  grid.add(new UnbreakableBrick(58, 0, 54, 20, 0, 1));
  assert.equal(grid.isCleared(), false);
  normal.active = false;
  assert.equal(grid.isCleared(), true);
});

test('BrickGrid: update and draw reach every active brick and skip destroyed ones', () => {
  const grid = makeGrid(['NNN']);
  grid.get(0, 1).active = false;
  const updated = [];
  for (const col of [0, 1, 2]) {
    grid.get(0, col).update = (dt) => updated.push([col, dt]); // spy
  }
  grid.update(0.5);
  assert.deepEqual(updated, [[0, 0.5], [2, 0.5]]);
  const ctx = makeStubCtx();
  grid.draw(ctx);
  assert.deepEqual(ctx.calls, [['fillRect', 0, 0, 54, 20], ['fillRect', 116, 0, 54, 20]]);
});

// ---- Bricks ----

test('NormalBrick: one hit destroys it and sends brickDestroyed', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['.N']);
  const brick = grid.get(0, 1);
  brick.hit(bus, grid);
  assert.equal(brick.active, false);
  assert.deepEqual(bus.events, [
    {
      name: 'brickDestroyed',
      detail: { type: 'normal', row: 0, col: 1, x: 85, y: 10, points: 10 },
    },
  ]);
});

test('NormalBrick: hitting a destroyed brick sends nothing more', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['N']);
  grid.get(0, 0).hit(bus, grid);
  grid.get(0, 0).hit(bus, grid);
  assert.equal(bus.events.length, 1);
});

test('StrongBrick: survives the first hit and breaks on the second', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['S']);
  const brick = grid.get(0, 0);
  const startColor = brick.color;
  brick.hit(bus, grid);
  assert.equal(brick.active, true);
  assert.notEqual(brick.color, startColor);
  assert.equal(bus.events[0].name, 'brickHit');
  assert.equal(bus.events[0].detail.brick, brick);
  brick.hit(bus, grid);
  assert.equal(brick.active, false);
  assert.equal(bus.events[1].name, 'brickDestroyed');
  assert.equal(bus.events[1].detail.points, 30);
});

test('UnbreakableBrick: survives any number of hits', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['U']);
  for (let i = 0; i < 100; i += 1) {
    grid.get(0, 0).hit(bus, grid);
  }
  assert.equal(grid.get(0, 0).active, true);
  assert.ok(bus.events.every((event) => event.name === 'brickHit'));
});

test('ExplosiveBrick: destroys all 8 neighbours but nothing further away', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['NNNNN', 'NNNNN', 'NNENN', 'NNNNN', 'NNNNN']);
  grid.get(2, 2).hit(bus, grid);
  assert.equal(grid.activeBricks().length, 25 - 9);
  for (const brick of grid.activeBricks()) {
    const isFar = Math.abs(brick.row - 2) > 1 || Math.abs(brick.col - 2) > 1;
    assert.ok(isFar);
  }
});

test('Scenario 1: an explosion raises the score by exactly 250', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['NSN', 'NEN', 'NNN']);
  grid.get(1, 1).hit(bus, grid);
  // Stub for score.js: add up the points of every event.
  const score = bus.events.reduce((sum, event) => sum + event.detail.points, 0);
  assert.equal(score, 250);
  assert.equal(bus.events.length, 1);
  assert.equal(bus.events[0].name, 'explosion');
  assert.equal(bus.events[0].detail.destroyed.length, 8);
});

test('ExplosiveBrick: breaks a strong brick but not an unbreakable one', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['SEU']);
  grid.get(0, 1).hit(bus, grid);
  assert.deepEqual(grid.activeBricks(), [grid.get(0, 2)]);
});

test('ExplosiveBrick: a chain sends one explosion per explosive brick', () => {
  const bus = makeStubBus();
  const grid = makeGrid(['EEEN']);
  grid.get(0, 0).hit(bus, grid);
  assert.equal(grid.activeBricks().length, 0);
  assert.deepEqual(
    bus.events.map((event) => event.name),
    ['explosion', 'explosion', 'explosion']
  );
  // Every brick except the one the ball hit is listed exactly once.
  const listed = bus.events.flatMap((event) => event.detail.destroyed);
  assert.equal(listed.length, 3);
  assert.equal(new Set(listed).size, 3);
});

test('Bricks: rect matches the format used by collision.js', () => {
  const brick = makeGrid(['.N']).get(0, 1);
  assert.deepEqual(brick.rect, { x: 58, y: 0, w: 54, h: 20 });
});

test('Polymorphism: one loop updates and draws every kind of entity', () => {
  const grid = makeGrid(['NSUE']);
  const entities = [new Paddle(300, 560, 100, 14, 400, 800), ...grid.activeBricks()];
  const lastCall = [];
  // Stub for the game loop: it never asks what type an entity is.
  for (const entity of entities) {
    const ctx = makeStubCtx();
    assert.ok(entity instanceof Entity);
    entity.update(1 / 120);
    entity.draw(ctx);
    assert.equal(ctx.calls[0][0], 'fillRect');
    lastCall.push(ctx.calls.at(-1)[0]);
  }
  assert.deepEqual(lastCall, ['fillRect', 'fillRect', 'fillRect', 'strokeRect', 'fill']);
});
