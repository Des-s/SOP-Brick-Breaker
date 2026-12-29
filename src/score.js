/**
 * Scoring logic as a subscriber to game events.
 * Owner: Josephine Enyonam Kpotosu
 * @module score
 */

/** Points for catching a power-up (value from docs/INTERFACES.md, section 5). */
const POWER_UP_POINTS = 50;

/** Keeps the player's score by listening to events on the bus. */
export class Score {
  /**
   * Start at zero and subscribe to every event that earns points.
   * @param {{on: Function}} bus Event bus from engine.js.
   */
  constructor(bus) {
    /** The current score. Other modules read this but do not change it. */
    this.value = 0;

    bus.on('brickDestroyed', (detail) => this.add(detail.points));
    bus.on('explosion', (detail) => this.add(detail.points));
    bus.on('powerUpCollected', () => this.add(POWER_UP_POINTS));
  }

  /**
   * Add points. Anything that is not a positive number is ignored,
   * so one bad event cannot spoil the score.
   * @param {number} points Points to add.
   * @returns {void}
   */
  add(points) {
    if (Number.isFinite(points) && points > 0) {
      this.value += points;
    }
  }

  /**
   * Go back to zero for a new game.
   * @returns {void}
   */
  reset() {
    this.value = 0;
  }
}

