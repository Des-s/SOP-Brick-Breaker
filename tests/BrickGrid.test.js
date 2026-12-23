/**
 * Tests for the BrickGrid.
 * Owner: Nora Asiedu Boateng
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BrickGrid } from '../src/entities/BrickGrid.js';
import { NormalBrick, UnbreakableBrick } from '../src/entities/Brick.js';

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
