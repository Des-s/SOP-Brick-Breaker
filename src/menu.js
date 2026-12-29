/**
 * Main menu.
 * Owner: Josephine Enyonam Kpotosu
 * @module menu
 */


/** Canvas size in game pixels (docs/INTERFACES.md, section 5). */
const WIDTH = 800;
const HEIGHT = 600;

const OPTIONS = ['Start game', 'High scores'];
const MAX_NAME_LENGTH = 12;

/** The screens shown outside play. Keys come in, drawing goes out. */
export class Menu {
  /**
   * @param {import('./highscores.js').HighScores} highScores The saved table.
   */
  constructor(highScores) {
    this.highScores = highScores;
    this.open();
  }

  /**
   * Show the main menu from the top.
   * @returns {void}
   */
  open() {
    this.screen = 'main'; // 'main' or 'scores'
    this.selected = 0;
    this.name = '';
  }

  /**
   * True while a new high score is waiting for a name. Keys such as P are
   * then letters, not commands.
   * @returns {boolean}
   */
  get isEnteringName() {
    return this.highScores.pending !== null;
  }

  /**
   * React to one key press.
   * @param {string} key The key property of a keydown event.
   * @returns {'start' | null} 'start' when the player chooses to play.
   */
  handleKey(key) {
    if (this.isEnteringName) {
      this.typeName(key);
    } else if (this.screen === 'scores') {
      if (key === 'Enter' || key === 'Escape') {
        this.screen = 'main';
      }
    } else if (key === 'ArrowUp' || key === 'ArrowDown') {
      // With two options, up and down both mean "the other one".
      this.selected = (this.selected + 1) % OPTIONS.length;
    } else if (key === 'Enter') {
      if (this.selected === 0) {
        return 'start';
      }
      this.screen = 'scores';
    }
    return null;
  }

  /**
   * Build up the player's name, and save it on Enter.
   * @param {string} key The key that was pressed.
   * @returns {void}
   */
  typeName(key) {
    if (key === 'Enter') {
      this.highScores.submitName(this.name);
      this.name = '';
      this.screen = 'scores';
    } else if (key === 'Backspace') {
      this.name = this.name.slice(0, -1);
    } else if (key.length === 1 && this.name.length < MAX_NAME_LENGTH) {
      // A single character is something typed. "Shift" and so on are longer.
      this.name += key;
    }
  }

  /**
   * Draw whichever screen is showing, over the whole canvas.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  draw(ctx) {
    ctx.save();
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (this.isEnteringName) {
      this.drawNameEntry(ctx);
    } else if (this.screen === 'scores') {
      this.drawScores(ctx);
    } else {
      this.drawMain(ctx);
    }
    ctx.restore();
  }

  /**
   * Write one line, centred across the screen.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @param {string} text What to write.
   * @param {number} y Height of the line.
   * @param {number} [size] Font size in pixels.
   * @param {string} [color] Text colour.
   * @returns {void}
   */
  write(ctx, text, y, size = 24, color = '#ffffff') {
    ctx.font = `${size}px sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(text, WIDTH / 2, y);
  }

  /**
   * Draw the title and the two options, with the chosen one in yellow.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  drawMain(ctx) {
    this.write(ctx, 'Brick-Breaker', 170, 56);
    OPTIONS.forEach((option, index) => {
      const chosen = index === this.selected;
      this.write(ctx, option, 310 + index * 50, 28, chosen ? '#ffee58' : '#ffffff');
    });
    this.write(ctx, 'Up / Down to choose, Enter to select', 520, 16);
  }

  /**
   * Draw the high-score table.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  drawScores(ctx) {
    this.write(ctx, 'High scores', 80, 40);
    if (this.highScores.entries.length === 0) {
      this.write(ctx, 'No scores yet', 250);
    }
    this.highScores.entries.forEach((entry, index) => {
      this.write(ctx, `${index + 1}. ${entry.name}  ${entry.score}`, 150 + index * 36);
    });
    this.write(ctx, 'Press Enter to go back', 560, 16);
  }

  /**
   * Draw the box where the player types a name.
   * @param {CanvasRenderingContext2D} ctx Canvas drawing context.
   * @returns {void}
   */
  drawNameEntry(ctx) {
    this.write(ctx, 'New high score!', 190, 40);
    this.write(ctx, `${this.highScores.pending}`, 250, 32);
    this.write(ctx, `Name: ${this.name}_`, 340, 28, '#ffee58');
    this.write(ctx, 'Type your name, then press Enter', 420, 16);
  }
}