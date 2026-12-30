import { Dialog, MyScores, Scoreboard, StartScreen, Volume, bylineAttributes, choose, el, hostByline, hostLogo, link, ownsKey, reducedMotion, volumeAttributes, type Channel, type Content, type Scores } from '@dbulk/game-shell';
import { makeGrid } from './backdrop.ts';
import { Board } from './board.ts';
import { formatTime, unitName } from './format.ts';
import { Game } from './game.ts';
import { DIFFICULTIES, type Difficulty } from './grader.ts';
import { CELLS, DIGITS } from './grid.ts';
import { LOGO } from './logo.ts';
import { Music } from './music.ts';
import { loadGame, saveGame, store } from './storage.ts';
import styles from './styles.ts';

const HELP = `Fill the grid so that every row, column and box has each of 1 to 9 once.

Move: arrow keys
Notes: N, or hold Shift with a digit
Undo and redo: Ctrl+Z and Ctrl+Y
Pause: P`;

const REPO = 'https://github.com/dbulk/sudoku';

const credits = (): Content => [
  el('p', {}, 'Made by ', link('Dave Bulkin', 'https://dave.bulkin.net'),
    '\nCode on ', link('GitHub', REPO), ', under the ', link('MIT license', `${REPO}/blob/main/LICENSE`),
    '\nLogo lettering from ', link('Rubik One', 'https://github.com/google/fonts/tree/main/ofl/rubikone'), ' by Hubert and Fischer'),
  el('p', {}, 'Music by ', link('Purrple Cat', 'https://purrplecat.itch.io/'),
    ', from ', link('Just Relax', 'https://purrplecat.itch.io/just-relax'),
    '\nUsed under ', link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'), ', compressed to make it smaller')
];

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  Home: [0, -8],
  End: [0, 8],
  PageUp: [-8, 0],
  PageDown: [8, 0]
};

const capitalize = (text: string): string => text[0].toUpperCase() + text.slice(1);
const myScores = (difficulty: Difficulty): MyScores => new MyScores(store, `mine:${difficulty}`);
const formatScore = (score: number): string => score.toLocaleString();

class SudokuGame extends HTMLElement {
  static readonly observedAttributes = [...bylineAttributes, ...volumeAttributes];
  /** The sounds a page around the game can set the volume of, each with an attribute such as music-volume */
  readonly channels: readonly Channel[] = ['music'];
  /** Set by a page that keeps public scores. Without it, there are only the player's own. */
  scores: Scores | undefined = undefined;

  private game!: Game;
  /** Whether the page's scores have been told of this game */
  private announced = false;
  private paused = false;
  private noteMode = false;
  /** Cells the last check found wrong, until they're changed */
  private wrong = new Set<number>();
  private ticker: number | undefined;
  private winTimer: number | undefined;
  private readonly root = this.attachShadow({ mode: 'open' });

  private readonly board = new Board(() => { this.render(); });
  private readonly level = el('span');
  private readonly time = el('b', { role: 'timer', ariaLabel: 'Time' });
  private readonly score = el('b');
  private readonly message = el('p', { className: 'message', role: 'status' });
  private readonly announcer = el('p', { className: 'sr-only', role: 'status' });
  private readonly dialog = el('dialog', { className: 'panel' });
  private readonly pauseDialog = new Dialog();

  private readonly volume = new Volume(store, this.channels);
  private readonly music = new Music(this.volume);
  private readonly musicButton = this.button('♪', () => {
    this.volume.toggle();
    this.showMusic();
    this.music.unlock();
  }, 'music');

  private readonly pauseButton = this.button('Pause', () => { this.setPaused(true); });

  private readonly notesButton = this.button('Notes', () => { this.toggleNoteMode(); });
  private readonly undoButton = this.button('Undo', () => { this.undo(); });
  private readonly redoButton = this.button('Redo', () => { this.redo(); });
  private readonly eraseButton = this.button('Erase', () => { this.erase(); });
  private readonly checkButton = this.button('Check', () => { this.check(); });
  private readonly digitButtons = DIGITS.map((digit) => this.button('', () => { this.enter(digit, this.noteMode); }));
  private readonly stage = el('div', { className: 'stage' }, this.board.element);
  private readonly page = el('div', { className: 'game' });
  private saved = loadGame(); // from before the start screen
  private chosen: Difficulty = this.saved?.difficulty ?? 'easy';
  private readonly start = new StartScreen({
    name: 'Sudoku',
    logo: LOGO,
    backdrop: makeGrid(),
    choices: choose('Difficulty', DIFFICULTIES.map((level) => [level, capitalize(level)] as const), this.chosen, (level) => { this.chosen = level; }),
    onPlay: () => { this.play(Game.create(this.chosen)); },
    onResume: () => { this.play(this.saved ?? Game.create(this.chosen)); },
    pages: {
      'High Scores': () => [this.scoresPanel(this.chosen)],
      'How to Play': () => [HELP],
      Credits: () => [...hostLogo(this), ...credits()]
    }
  });

  constructor () {
    super();
    this.root.append(
      el('style', {}, styles),
      this.page,
      this.pauseDialog.element,
      this.dialog,
      this.start.element
    );
    this.page.append(
      el('header', {},
        el('h1', {}, 'Sudoku'),
        this.musicButton,
        this.pauseButton,
        this.button('New Game', () => { this.showNewGame(); })
      ),
      el('div', { className: 'status' },
        this.level,
        el('div', {}, el('span', {}, 'Time '), this.time),
        el('div', {}, el('span', {}, 'Score '), this.score)
      ),
      this.stage,
      this.message,
      el('div', { className: 'controls' },
        el('div', { className: 'digits', role: 'group', ariaLabel: 'Digits' }, ...this.digitButtons),
        el('div', { className: 'tools', role: 'group', ariaLabel: 'Tools' },
          this.notesButton, this.eraseButton, this.checkButton, this.undoButton, this.redoButton)
      ),
      this.announcer
    );
    this.musicButton.ariaLabel = this.musicButton.title = 'Music';
    this.showMusic();
    // However it was closed, the game is back in use and the clock picks up again, unless it's paused
    this.dialog.addEventListener('close', () => {
      if (this.paused) {
        this.showPause();
      } else {
        this.page.inert = false;
        this.syncClock();
      }
    });
  }

  connectedCallback (): void {
    document.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('pagehide', this.save);
    this.ticker = window.setInterval(() => {
      if (!this.start.shown) {
        this.renderStatus();
      }
    }, 250);
    this.dialog.close();
    this.pauseDialog.element.close();
    this.openStart(loadGame());
  }

  /** Leaves the game there is, which can be resumed */
  private showStart (): void {
    clearTimeout(this.winTimer);
    this.game.timer.pause();
    this.save();
    this.openStart(this.game);
  }

  private openStart (saved: Game | null): void {
    this.paused = false;
    this.page.inert = false;
    this.saved = saved;
    this.page.hidden = true;
    this.start.show(saved !== null && !saved.solved);
    this.start.focus();
    this.syncMusic();
  }

  /** A page around the game can say whose site it is, under the game's name. One that sets music-volume, from 0 to 1, takes over from the game's own button for it. */
  attributeChangedCallback (name: string, _old: string | null, value: string | null): void {
    if (bylineAttributes.includes(name)) {
      this.start.setByline(hostByline(this));
    } else {
      this.volume.setAttribute(name, value);
      this.showMusic();
      this.music.update();
    }
  }

  private showMusic (): void {
    this.musicButton.ariaPressed = String(!this.volume.muted);
    this.musicButton.hidden = !this.volume.playerDecides;
  }

  /** The music goes on behind dialogs and once the game is solved, but not while it's paused or out of sight */
  private syncMusic (): void {
    this.music.setPlaying(!this.start.shown && !this.paused && !document.hidden);
  }

  private play (game: Game): void {
    this.start.hide();
    this.page.hidden = false;
    this.startGame(game);
    this.music.unlock();
    this.board.focus();
  }

  disconnectedCallback (): void {
    document.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('pagehide', this.save);
    clearInterval(this.ticker);
    clearTimeout(this.winTimer);
    this.start.stop();
    this.music.close();
    if (!this.start.shown) {
      this.game.timer.pause();
      this.save();
    }
  }

  private button (label: string, onClick: () => void, className = ''): HTMLButtonElement {
    const button = el('button', { type: 'button', className }, label);
    button.addEventListener('click', () => {
      if (button.ariaDisabled !== 'true') {
        onClick();
      }
    });
    // Leave focus on the board, so clicking and typing can be mixed
    button.addEventListener('mousedown', (event) => { event.preventDefault(); });
    return button;
  }

  private startGame (game: Game): void {
    clearTimeout(this.winTimer);
    this.game = game;
    this.announced = false;
    this.wrong = new Set();
    this.noteMode = false;
    this.paused = false;
    this.board.selected = Math.max(0, game.values.indexOf(0));
    this.message.textContent = game.solved ? `Solved! You scored ${formatScore(game.score)}` : '';
    this.announcer.textContent = '';
    this.syncClock();
    this.syncMusic();
    this.save();
    this.render();
  }

  /** The clock runs whenever the board can be played */
  private syncClock (): void {
    if (this.start.shown || this.paused || this.dialog.open || this.game.solved) {
      this.game.timer.pause();
    } else {
      this.game.timer.start();
    }
  }

  private setPaused (paused: boolean): void {
    if (this.game.solved || this.paused === paused) {
      return;
    }
    this.paused = paused;
    this.syncClock();
    this.syncMusic();
    this.save();
    this.render();
    this.page.inert = paused;
    if (!paused) {
      this.board.focus();
    } else if (!this.dialog.open) { // or once that closes
      this.showPause();
    }
  }

  private showPause (): void {
    this.pauseDialog.show({
      title: 'Paused',
      content: [HELP],
      action: 'Resume',
      onClose: () => { this.setPaused(false); },
      other: { label: 'Menu', onClose: () => { this.showStart(); } }
    });
  }

  private readonly save = (): void => {
    if (!this.start.shown) {
      saveGame(this.game);
    }
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden && !this.start.shown) {
      this.setPaused(true);
      this.save();
    }
    this.syncMusic(); // a solved game doesn't pause
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    // Keys typed into the page around the game, such as on its controls, are left alone
    if (!ownsKey(event, this)) {
      return;
    }
    if (this.start.shown) {
      if (event.key === 'Escape') {
        this.start.back();
      }
      return;
    }
    if (event.key === 'Escape' && (this.dialog.open || this.paused)) {
      if (this.dialog.open) {
        this.dialog.close();
      } else {
        this.pauseDialog.escape();
      }
      return;
    }
    if (event.altKey || this.paused || this.dialog.open) {
      return;
    }
    const key = event.key.toLowerCase();
    if (event.ctrlKey || event.metaKey) {
      // Anything else, like ctrl+R, is the browser's
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) {
          this.redo();
        } else {
          this.undo();
        }
      }
      return;
    }
    // Keys are for the board, or for when nothing has focus
    const focused = this.root.activeElement;
    if (focused === null ? document.activeElement !== document.body : !this.board.element.contains(focused)) {
      return;
    }
    // Shift changes what a digit key types, so go by where the key is
    const digit = Number(/^[1-9]$/.exec(event.key)?.[0] ?? /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1]);
    if (event.key in ARROWS) {
      this.board.move(...ARROWS[event.key]);
    } else if (['Backspace', 'Delete', '0'].includes(event.key)) {
      this.erase();
    } else if (digit > 0) {
      this.enter(digit, this.noteMode !== event.shiftKey);
    } else if (key === 'n') {
      this.toggleNoteMode();
    } else if (key === 'p') {
      this.setPaused(true);
    } else {
      return;
    }
    event.preventDefault();
  };

  private toggleNoteMode (): void {
    this.noteMode = !this.noteMode;
    this.announcer.textContent = `Notes ${this.noteMode ? 'on' : 'off'}`;
    this.render();
  }

  private enter (digit: number, asNote: boolean): void {
    const cell = this.board.selected;
    if (asNote) {
      if (this.game.toggleNote(cell, digit)) {
        this.changed(`Note ${digit} ${this.game.notes[cell].includes(digit) ? 'added' : 'removed'}`);
      }
      return;
    }
    const completed = this.game.place(cell, digit);
    if (completed === null) {
      return;
    }
    const conflict = this.game.conflicts.includes(cell);
    this.changed([
      `${digit} placed${conflict ? ', conflict' : ''}`,
      ...completed.map((unit) => `${unitName(unit)} complete`)
    ].join('. '));
    this.board.pop(cell);
    if (this.game.solved) {
      this.win(cell);
    } else {
      this.board.ripple(cell, new Set(completed.flat()));
    }
  }

  private erase (): void {
    if (this.game.erase(this.board.selected)) {
      this.changed('Erased');
    }
  }

  private undo (): void {
    if (this.game.undo()) {
      this.changed('Undone');
    }
  }

  private redo (): void {
    if (this.game.redo()) {
      this.changed('Redone');
    }
  }

  /** Follows every move */
  private changed (announcement: string): void {
    // Told at the first move, as the first game is on screen before the page can set scores
    if (!this.announced && this.scores !== undefined) {
      this.announced = true;
      this.scores.start();
    }
    this.wrong = new Set();
    this.message.textContent = '';
    this.announcer.textContent = announcement;
    this.save();
    this.render();
  }

  private check (): void {
    this.wrong = new Set(this.game.check());
    const count = this.wrong.size;
    this.message.textContent = count === 0 ? 'No mistakes so far' : `${count} ${count === 1 ? 'mistake' : 'mistakes'}`;
    this.save();
    this.render();
  }

  private win (from: number): void {
    const { difficulty, score } = this.game;
    // Kept at once, as New Game can be pressed before the dialog is up
    const mine = myScores(difficulty);
    const place = mine.add(score, Date.now());
    const duration = this.board.ripple(from, CELLS);
    this.message.textContent = `Solved! You scored ${formatScore(score)}`;
    this.winTimer = window.setTimeout(() => { this.showWin(mine, place); }, reducedMotion() ? 0 : duration);
  }

  private showWin (mine: MyScores, place: number): void {
    const { difficulty, timer, score, checks } = this.game;
    const totals = [['Time', formatTime(timer.elapsed)], ['Score', formatScore(score)], ['Checks', String(checks)]];
    const board = this.scoreboard(difficulty, mine, place);
    this.showDialog('Solved!',
      el('dl', { className: 'totals' },
        ...totals.map(([name, value]) => el('div', {}, el('dt', {}, name), el('dd', {}, value)))),
      board.element,
      el('p', {}, 'Play again?'),
      this.levelButtons());
    if (this.scores !== undefined) {
      void board.connect(this.scores, score);
    }
  }

  private scoreboard (difficulty: Difficulty, mine = myScores(difficulty), place = -1): Scoreboard {
    return new Scoreboard({ store, mine: mine.entries, place, format: formatScore, board: difficulty });
  }

  private showNewGame (): void {
    clearTimeout(this.winTimer);
    const started = !this.game.solved && this.game.values.some((digit, cell) => digit !== this.game.givens[cell]);
    this.showDialog('New Game',
      el('p', {}, started ? 'This replaces the game you’re playing.' : 'Choose a difficulty.'),
      this.levelButtons(),
      this.button('High Scores', () => { this.showScores(this.game.difficulty); }, 'wide'),
      this.button('Menu', () => { this.dialog.close(); this.showStart(); }, 'wide'));
  }

  private showScores (difficulty: Difficulty): void {
    const panel = this.scoresPanel(difficulty);
    this.showDialog('High Scores', panel);
    panel.querySelector<HTMLElement>('[aria-pressed=true]')?.focus();
  }

  /** The scores at one difficulty, with buttons for the others */
  private scoresPanel (first: Difficulty): HTMLElement {
    const place = el('div');
    const show = (difficulty: Difficulty): void => {
      const board = this.scoreboard(difficulty);
      place.replaceChildren(board.element);
      buttons.forEach((button, i) => { button.ariaPressed = String(DIFFICULTIES[i] === difficulty); });
      if (this.scores !== undefined) {
        void board.connect(this.scores);
      }
    };
    const buttons = DIFFICULTIES.map((difficulty) => this.button(capitalize(difficulty), () => { show(difficulty); }));
    show(first);
    return el('div', { className: 'scores-panel' },
      el('div', { className: 'boards', role: 'group', ariaLabel: 'Difficulty' }, ...buttons),
      place);
  }

  private levelButtons (): HTMLElement {
    return el('div', { className: 'levels' }, ...DIFFICULTIES.map((difficulty) => this.button(
      capitalize(difficulty),
      () => { this.choose(difficulty); },
      difficulty === this.game.difficulty ? 'primary' : ''
    )));
  }

  private showDialog (title: string, ...content: HTMLElement[]): void {
    this.dialog.ariaLabel = title;
    this.dialog.replaceChildren(
      el('h2', {}, title),
      ...content,
      this.button('Close', () => { this.dialog.close(); }, 'wide')
    );
    // Not modal, which would shut off the whole page around the game as well
    this.dialog.show();
    this.page.inert = true;
    // Without scrolling, which would pass over what's above in a short box
    this.dialog.querySelector<HTMLElement>('.levels .primary')?.focus({ preventScroll: true });
    this.dialog.scrollTop = 0;
    this.syncClock();
  }

  private choose (difficulty: Difficulty): void {
    this.dialog.close();
    this.startGame(Game.create(difficulty));
    this.board.focus();
  }

  private render (): void {
    const { game, paused } = this;
    const locked = paused || game.solved;
    const setDisabled = (button: HTMLButtonElement, disabled: boolean): void => { button.ariaDisabled = String(disabled); };

    this.board.render(game, this.wrong);
    this.stage.classList.toggle('paused', paused);
    setDisabled(this.pauseButton, locked);

    this.notesButton.ariaPressed = String(this.noteMode);
    setDisabled(this.notesButton, locked);
    setDisabled(this.eraseButton, locked);
    setDisabled(this.checkButton, locked);
    setDisabled(this.undoButton, locked || !game.canUndo);
    setDisabled(this.redoButton, locked || !game.canRedo);
    this.digitButtons.forEach((button, i) => {
      const left = game.remaining(DIGITS[i]);
      button.replaceChildren(String(DIGITS[i]), el('small', {}, String(left)));
      button.ariaLabel = `${DIGITS[i]}, ${left} left`;
      button.classList.toggle('done', left === 0);
      setDisabled(button, locked);
    });
    this.renderStatus();
  }

  private renderStatus (): void {
    this.level.textContent = capitalize(this.game.difficulty);
    this.time.textContent = formatTime(this.game.timer.elapsed);
    this.score.textContent = formatScore(this.game.score);
  }
}

customElements.define('sudoku-game', SudokuGame);
