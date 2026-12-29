/**
 * Top-10 high-score table in localStorage with name entry.
 * Owner: Josephine Enyonam Kpotosu
 * @module highscores
 */

const STORAGE_KEY = 'brickBreakerHighScores';
const MAX_ENTRIES = 10;
const MAX_NAME_LENGTH = 12;

/**
 * Tidy up a typed name.
 * @param {*} name What the player typed.
 * @returns {string} A trimmed, short name, or "Player" if nothing was typed.
 */
export function cleanName(name) {
  const text = String(name ?? '').trim().slice(0, MAX_NAME_LENGTH);
  return text || 'Player';
}

/**
 * Check that a saved entry has a name and a usable score.
 * @param {*} entry Anything read from storage.
 * @returns {boolean}
 */
function isValidEntry(entry) {
  return typeof entry?.name === 'string' && Number.isFinite(entry.score) && entry.score > 0;
}

/** The best scores, highest first. */
export class HighScores {
  /**
   * Load the saved table and wait for the game to end.
   * @param {{on: Function}} bus Event bus from engine.js.
   * @param {{getItem: Function, setItem: Function}} [storage] Where to save.
   *   The browser's localStorage unless a test passes its own.
   */
  constructor(bus, storage = globalThis.localStorage) {
    this.storage = storage;
    this.entries = this.load();
    /** A score waiting for the player's name, or null. */
    this.pending = null;

    bus.on('gameOver', (detail) => {
      this.pending = this.qualifies(detail.score) ? detail.score : null;
    });
  }

  /**
   * Read the table from storage. Missing or damaged data gives an empty table.
   * @returns {{name: string, score: number}[]}
   */
  load() {
    try {
      const saved = JSON.parse(this.storage.getItem(STORAGE_KEY));
      if (!Array.isArray(saved)) {
        return [];
      }
      return saved
        .filter(isValidEntry)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES);
    } catch {
      return [];
    }
  }

  /**
   * Write the table to storage. If the browser refuses, the game carries on
   * and the table lasts until the page is closed.
   * @returns {void}
   */
  save() {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
    } catch {
      // Storage is full or blocked: nothing more we can do.
    }
  }

  /**
   * Is this score good enough for the table?
   * @param {number} score Final score.
   * @returns {boolean}
   */
  qualifies(score) {
    if (!Number.isFinite(score) || score <= 0) {
      return false;
    }
    return this.entries.length < MAX_ENTRIES || score > this.entries.at(-1).score;
  }

  /**
   * Save the waiting score under the player's name.
   * @param {string} name What the player typed.
   * @returns {void}
   */
  submitName(name) {
    if (this.pending === null) {
      return;
    }
    this.entries.push({ name: cleanName(name), score: this.pending });
    this.entries.sort((a, b) => b.score - a.score);
    this.entries = this.entries.slice(0, MAX_ENTRIES);
    this.pending = null;
    this.save();
  }
}