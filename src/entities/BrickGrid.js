/**
 * Bricks stored by row and column; nearby-brick lookup.
 * Owner: Nora Asiedu Boateng
 * @module BrickGrid
 */
import { Entity } from './Entity.js';

/**
 * Holds the bricks of one level. An empty cell is simply not stored.
 * It is an Entity too, so the game loop can treat all the bricks as one object.
 */
export class BrickGrid extends Entity {
  /** Create an empty grid. Each brick has its own position, so the grid sits at 0, 0. */
  constructor() {
    super(0, 0);
    /** Maps a "row,col" key to the brick in that cell. */
    this.cells = new Map();
  }

  /**
   * Store a brick in the cell given by its own row and col.
   * @param {import('./Brick.js').Brick} brick Brick to store.
   * @returns {void}
   */
  add(brick) {
    this.cells.set(`${brick.row},${brick.col}`, brick);
  }

  /**
   * Find the brick in one cell.
   * @param {number} row Grid row.
   * @param {number} col Grid column.
   * @returns {import('./Brick.js').Brick | undefined} Undefined if empty.
   */
  get(row, col) {
    return this.cells.get(`${row},${col}`);
  }

  /**
   * List the bricks still in play, for drawing and collision checks.
   * @returns {import('./Brick.js').Brick[]}
   */
  activeBricks() {
    return [...this.cells.values()].filter((brick) => brick.active);
  }

  /**
   * List the active bricks in the 8 cells around a cell.
   * @param {number} row Grid row of the middle cell.
   * @param {number} col Grid column of the middle cell.
   * @returns {import('./Brick.js').Brick[]}
   */
  neighbours(row, col) {
    const found = [];
    for (let r = row - 1; r <= row + 1; r += 1) {
      for (let c = col - 1; c <= col + 1; c += 1) {
        const brick = this.get(r, c);
        const isMiddle = r === row && c === col;
        if (brick && brick.active && !isMiddle) {
          found.push(brick);
        }
      }
    }
    return found;
  }

  /**
   * Update every brick still in play.
   * @param {number} dt Time step in seconds.
   * @returns {void}
   */
  update(dt) {
    for (const brick of this.activeBricks()) {
      brick.update(dt);
    }
  }

  /**
   * Draw every brick still in play. Each brick type draws itself its own way.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    for (const brick of this.activeBricks()) {
      brick.draw(ctx);
    }
  }

  /**
   * Check whether every breakable brick is gone, so the level is complete.
   * @returns {boolean}
   */
  isCleared() {
    return this.activeBricks().every((brick) => !brick.breakable);
  }
}
