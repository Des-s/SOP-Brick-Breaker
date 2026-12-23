/**
 * Brick base class and NormalBrick, StrongBrick, UnbreakableBrick, ExplosiveBrick.
 * Owner: Nora Asiedu Boateng
 * @module Brick
 */
import { Entity } from './Entity.js';

/**
 * Shared behaviour of all bricks. The game creates the subclasses below,
 * not Brick itself. Its x and y are the TOP-LEFT corner.
 */
export class Brick extends Entity {
  // Default values. Subclasses replace the ones that differ.
  type = 'brick';
  hits = 1; // hits still needed to break it
  points = 0;
  breakable = true;
  color = '#999999';

  /**
   * @param {number} x Left edge in game pixels.
   * @param {number} y Top edge in game pixels.
   * @param {number} w Width in game pixels.
   * @param {number} h Height in game pixels.
   * @param {number} row Row in the level grid.
   * @param {number} col Column in the level grid.
   */
  constructor(x, y, w, h, row, col) {
    super(x, y);
    this.w = w;
    this.h = h;
    this.row = row;
    this.col = col;
  }

  /**
   * The brick's rectangle, in the form the collision functions use.
   * @returns {{x: number, y: number, w: number, h: number}}
   */
  get rect() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  /**
   * React to being hit once by a ball.
   * @param {{emit: Function}} bus Event bus from engine.js.
   * @param {import('./BrickGrid.js').BrickGrid} grid Bricks of the level.
   * @returns {void}
   */
  hit(bus, grid) {
    if (!this.active) {
      return;
    }
    this.hits -= 1;
    if (this.hits > 0) {
      bus.emit('brickHit', { brick: this });
    } else {
      this.destroy(bus, grid);
    }
  }

  /**
   * Break this brick because a ball used up its last hit.
   * @param {{emit: Function}} bus Event bus.
   * @param {import('./BrickGrid.js').BrickGrid} grid Used by ExplosiveBrick.
   * @returns {void}
   */
  destroy(bus, grid) {
    this.active = false;
    bus.emit('brickDestroyed', {
      type: this.type,
      row: this.row,
      col: this.col,
      x: this.x + this.w / 2,
      y: this.y + this.h / 2,
      points: this.points,
    });
  }

  /**
   * Break this brick because a neighbour exploded, however many hits it has
   * left. No brickDestroyed event: the explosion's 250 points cover it.
   * @param {{emit: Function}} bus Used by ExplosiveBrick.
   * @param {import('./BrickGrid.js').BrickGrid} grid Used by ExplosiveBrick.
   * @returns {void}
   */
  blowUp(bus, grid) {
    this.active = false;
  }

  /**
   * Draw the brick as a filled rectangle.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}

/** Destroyed by one hit. */
export class NormalBrick extends Brick {
  type = 'normal';
  points = 10;
  color = '#66bb6a';
}

/** Needs two hits, and turns paler after the first. */
export class StrongBrick extends Brick {
  type = 'strong';
  hits = 2;
  points = 30;
  color = '#5c6bc0';

  /**
   * Change colour to show the damage, then count the hit as usual.
   * @param {{emit: Function}} bus Event bus.
   * @param {import('./BrickGrid.js').BrickGrid} grid Bricks of the level.
   * @returns {void}
   */
  hit(bus, grid) {
    this.color = '#9fa8da';
    super.hit(bus, grid);
  }
}

/** Never destroyed, neither by a ball nor by an explosion. */
export class UnbreakableBrick extends Brick {
  type = 'unbreakable';
  breakable = false;
  color = '#757575';

  /**
   * Report the hit, for the sound effect, but take no damage.
   * @param {{emit: Function}} bus Event bus.
   * @param {import('./BrickGrid.js').BrickGrid} grid Not used.
   * @returns {void}
   */
  hit(bus, grid) {
    bus.emit('brickHit', { brick: this });
  }

  /**
   * Ignore the explosion.
   * @param {{emit: Function}} bus Not used.
   * @param {import('./BrickGrid.js').BrickGrid} grid Not used.
   * @returns {void}
   */
  blowUp(bus, grid) {}

  /**
   * Draw the brick with a light border so that it looks solid.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    super.draw(ctx);
    ctx.strokeStyle = '#eeeeee';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x + 1, this.y + 1, this.w - 2, this.h - 2);
  }
}

/** Destroys the bricks around it when it is destroyed. */
export class ExplosiveBrick extends Brick {
  type = 'explosive';
  points = 250;
  color = '#ef5350';

  /**
   * A ball broke this brick, so it explodes.
   * @param {{emit: Function}} bus Event bus.
   * @param {import('./BrickGrid.js').BrickGrid} grid Bricks of the level.
   * @returns {void}
   */
  destroy(bus, grid) {
    this.blowUp(bus, grid);
  }

  /**
   * Destroy this brick and its neighbours. An explosive neighbour explodes
   * too. The chain always ends, because each brick explodes only while active.
   * @param {{emit: Function}} bus Event bus.
   * @param {import('./BrickGrid.js').BrickGrid} grid Bricks of the level.
   * @returns {void}
   */
  blowUp(bus, grid) {
    this.active = false;
    const destroyed = [];
    for (const brick of grid.neighbours(this.row, this.col)) {
      // A chain explosion may already have destroyed this neighbour.
      if (brick.active && brick.breakable) {
        destroyed.push(brick);
        brick.blowUp(bus, grid);
      }
    }
    bus.emit('explosion', {
      row: this.row,
      col: this.col,
      x: this.x + this.w / 2,
      y: this.y + this.h / 2,
      destroyed,
      points: this.points,
    });
  }

  /**
   * Draw the brick with a yellow dot in the middle as a warning.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    super.draw(ctx);
    ctx.fillStyle = '#ffee58';
    ctx.beginPath();
    ctx.arc(this.x + this.w / 2, this.y + this.h / 2, this.h / 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
