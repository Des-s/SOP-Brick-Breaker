/**
 * Ball movement, swept collision (no tunnelling) and bounces.
 * Owner: Deseree Dzigbordi Horgle
 * @module Ball
 */
import { Entity } from './Entity.js';
import { circleRect, collisionSide, paddleBounce } from '../collision.js';

/**
 * The ball. Its x and y are the CENTRE (bricks and the paddle use the top-left
 * corner). It moves in small sub-steps so it cannot pass through anything.
 */
export class Ball extends Entity {
  /**
   * @param {number} x Centre x in game pixels.
   * @param {number} y Centre y in game pixels.
   * @param {number} radius Radius in game pixels.
   * @param {number} speed Speed in pixels per second.
   * @param {number} maxBounceAngle Largest angle off the paddle, in radians.
   * @param {{width: number, height: number, paddle: import('./Paddle.js').Paddle,
   *   bus: {emit: Function}, grid: import('./BrickGrid.js').BrickGrid}} world
   *   Play area size and the objects the ball can hit.
   */
  constructor(x, y, radius, speed, maxBounceAngle, world) {
    super(x, y);
    this.radius = radius;
    this.speed = speed;
    this.maxBounceAngle = maxBounceAngle;
    this.world = world;
    this.vx = 0;
    this.vy = 0;
    /** False while the ball sits on the paddle waiting to be launched. */
    this.launched = false;
  }

  /**
   * Send the ball straight up from the paddle. Does nothing if already moving.
   * @returns {void}
   */
  launch() {
    if (this.launched) {
      return;
    }
    this.launched = true;
    this.vx = 0;
    this.vy = -this.speed;
  }

  /**
   * Move the ball, in sub-steps no longer than half its radius, and bounce
   * off walls, the paddle and bricks. Before launch it rides on the paddle.
   * @param {number} dt Time step in seconds.
   * @returns {void}
   */
  update(dt) {
    const { paddle } = this.world;
    if (!this.launched) {
      this.x = paddle.x + paddle.w / 2;
      this.y = paddle.y - this.radius;
      return;
    }
    // Swept collision: split the move so no step is longer than radius / 2.
    const distance = Math.hypot(this.vx, this.vy) * dt;
    const steps = Math.max(1, Math.ceil(distance / (this.radius / 2)));
    const h = dt / steps;
    for (let i = 0; i < steps && this.active; i += 1) {
      this.x += this.vx * h;
      this.y += this.vy * h;
      this.hitWalls();
      this.hitPaddle();
      this.hitBricks();
    }
  }

  /**
   * Bounce off the left, right and top walls. Falling below the bottom takes
   * the ball out of play; game.js then decides whether a life is lost.
   * @returns {void}
   */
  hitWalls() {
    const { width, height, bus } = this.world;
    const r = this.radius;
    if (this.x - r < 0) {
      this.x = r;
      this.vx = Math.abs(this.vx);
      bus.emit('wallHit', { side: 'left' });
    }
    if (this.x + r > width) {
      this.x = width - r;
      this.vx = -Math.abs(this.vx);
      bus.emit('wallHit', { side: 'right' });
    }
    if (this.y - r < 0) {
      this.y = r;
      this.vy = Math.abs(this.vy);
      bus.emit('wallHit', { side: 'top' });
    }
    if (this.y - r > height) {
      this.active = false;
    }
  }

  /**
   * Bounce off the paddle at an angle set by where the ball lands (Scenario 1).
   * Only while moving down, so the ball cannot stick inside the paddle.
   * @returns {void}
   */
  hitPaddle() {
    const { paddle, bus } = this.world;
    if (this.vy <= 0) {
      return;
    }
    if (!circleRect(this.x, this.y, this.radius, paddle.rect)) {
      return;
    }
    const bounce = paddleBounce(this.x, paddle.rect, this.speed, this.maxBounceAngle);
    this.vx = bounce.vx;
    this.vy = bounce.vy;
    this.y = paddle.y - this.radius;
    bus.emit('paddleHit', { hitPos: bounce.hit });
  }

  /**
   * Bounce off the first brick touched in this sub-step and tell it it was hit.
   * At most one brick per sub-step, so a corner never flips the ball twice.
   * @returns {void}
   */
  hitBricks() {
    const { grid, bus } = this.world;
    if (!grid) {
      return;
    }
    for (const brick of this.nearbyBricks()) {
      const side = collisionSide(this.x, this.y, this.radius, brick.rect);
      if (!side) {
        continue;
      }
      const direction = side.push < 0 ? -1 : 1;
      if (side.axis === 'x') {
        this.x += side.push;
        this.vx = direction * Math.abs(this.vx);
      } else {
        this.y += side.push;
        this.vy = direction * Math.abs(this.vy);
      }
      brick.hit(bus, grid);
      return;
    }
  }

  /**
   * The bricks worth checking this sub-step.
   * For now every active brick: O(n) per sub-step. To be replaced by a
   * 3 x 3 cell lookup once BrickGrid can find the cell under a point.
   * @returns {import('./Brick.js').Brick[]}
   */
  nearbyBricks() {
    return this.world.grid.activeBricks();
  }

  /**
   * Draw the ball as a white circle.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
