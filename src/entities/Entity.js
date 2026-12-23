/**
 * Base class for everything on screen: update(dt) and draw(ctx).
 * Owner: Nora Asiedu Boateng
 * @module Entity
 */

/** The game loop only needs to know about update(dt), draw(ctx) and active. */
export class Entity {
  /**
   * @param {number} x Horizontal position in game pixels.
   * @param {number} y Vertical position in game pixels (y grows downwards).
   */
  constructor(x, y) {
    this.x = x;
    this.y = y;
    /** False once the entity is out of play and should be ignored. */
    this.active = true;
  }

  /**
   * Advance the entity by one time step. Does nothing by default, which
   * suits entities that never move, such as bricks.
   * @param {number} dt Time step in seconds.
   * @returns {void}
   */
  update(dt) {}

  /**
   * Draw the entity. Every subclass must override this.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    throw new Error(`${this.constructor.name} must implement draw(ctx)`);
  }
}
