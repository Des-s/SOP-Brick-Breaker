/**
 * The paddle, moved from the input state.
 * Owner: Nora Asiedu Boateng
 * @module Paddle
 */
import { Entity } from './Entity.js';

/** The player's paddle. Its x and y are the TOP-LEFT corner. */
export class Paddle extends Entity {
  /**
   * @param {number} x Left edge in game pixels.
   * @param {number} y Top edge in game pixels.
   * @param {number} w Width in game pixels.
   * @param {number} h Height in game pixels.
   * @param {number} speed Keyboard speed in pixels per second.
   * @param {number} worldWidth Width of the play area in game pixels.
   */
  constructor(x, y, w, h, speed, worldWidth) {
    super(x, y);
    this.w = w;
    this.h = h;
    this.speed = speed;
    this.worldWidth = worldWidth;
    /** Keyboard direction: -1 is left, 0 is still, 1 is right. */
    this.direction = 0;
  }

  /**
   * The paddle's rectangle, in the form the collision functions use.
   * @returns {{x: number, y: number, w: number, h: number}}
   */
  get rect() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  /**
   * Move in the current direction, staying inside the play area.
   * @param {number} dt Time step in seconds.
   * @returns {void}
   */
  update(dt) {
    this.x += this.direction * this.speed * dt;
    this.keepInside();
  }

  /**
   * Centre the paddle on a position, for mouse and touch control.
   * @param {number} centreX Wanted centre x in game pixels.
   * @returns {void}
   */
  moveTo(centreX) {
    this.x = centreX - this.w / 2;
    this.keepInside();
  }

  /**
   * Push the paddle back if it has crossed the left or right edge.
   * @returns {void}
   */
  keepInside() {
    const maxX = this.worldWidth - this.w;
    this.x = Math.max(0, Math.min(this.x, maxX));
  }

  /**
   * Draw the paddle as a filled rectangle.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    ctx.fillStyle = '#4fc3f7';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}
