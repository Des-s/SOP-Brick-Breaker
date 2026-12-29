/**
 * Score, lives and level display, pause overlay and game-over screen.
 * Owner: Josephine Enyonam Kpotosu
 * @module hud
 */


/** Canvas size in game pixels (docs/INTERFACES.md, section 5). */
const WIDTH = 800;
const HEIGHT = 600;

/** Exact wording required by Scenario 2. */
export const PAUSE_MESSAGE = 'Paused – press P to continue';

/** Draws the information on top of the game. It never changes the game. */
export class Hud {
  /**
   * Listen for pausing and for the end of the game.
   * @param {{on: Function}} bus Event bus from engine.js.
   */
  constructor(bus) {
    this.paused = false;
    /** The gameOver details while that screen is showing, otherwise null. */
    this.result = null;

    bus.on('pauseChanged', (detail) => {
      this.paused = detail.paused;
    });
    bus.on('gameOver', (detail) => {
      this.result = detail;
    });
  }

  /**
   * Forget the last game's screens. Call when a new game starts.
   * @returns {void}
   */
  reset() {
    this.paused = false;
    this.result = null;
  }

  /**
   * Draw the HUD. Call after the game objects, so that it sits on top.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @param {{score: number, lives: number, level: number}} status Current numbers.
   * @returns {void}
   */
  draw(ctx, status) {
    ctx.save();
    this.drawStatus(ctx, status);
    if (this.result) {
      this.drawGameOver(ctx);
    } else if (this.paused) {
      this.drawOverlay(ctx);
      this.drawCentred(ctx, PAUSE_MESSAGE, HEIGHT / 2, 32);
    }
    ctx.restore();
  }

  /**
   * Draw score, level and lives along the top.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @param {{score: number, lives: number, level: number}} status Current numbers.
   * @returns {void}
   */
  drawStatus(ctx, { score, lives, level }) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 12, 10);
    ctx.textAlign = 'center';
    ctx.fillText(`Level: ${level}`, WIDTH / 2, 10);
    ctx.textAlign = 'right';
    ctx.fillText(`Lives: ${lives}`, WIDTH - 12, 10);
  }

  /**
   * Darken the whole game so that a message is easy to read.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  drawOverlay(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  /**
   * Write one line of white text in the middle of the screen.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @param {string} text What to write.
   * @param {number} y Height of the line.
   * @param {number} size Font size in pixels.
   * @returns {void}
   */
  drawCentred(ctx, text, y, size) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, WIDTH / 2, y);
  }

  /**
   * Draw the game-over (or win) screen.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  drawGameOver(ctx) {
    this.drawOverlay(ctx);
    const title = this.result.won ? 'You win!' : 'Game over';
    this.drawCentred(ctx, title, HEIGHT / 2 - 30, 48);
    this.drawCentred(ctx, `Final score: ${this.result.score}`, HEIGHT / 2 + 30, 24);
  }
}
