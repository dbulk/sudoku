import { DIFFICULTIES, type Difficulty } from './grader.ts';
import { CELLS, conflicts, DIGITS, formatGrid, type Grid, parseGrid, peers, units } from './grid.ts';
import { puzzles } from './puzzles.ts';
import type { Random } from './random.ts';
import { scoreFor } from './score.ts';
import { findSolutions } from './solver.ts';
import { Timer } from './timer.ts';
import { vary } from './variation.ts';

interface Position {
  values: Grid
  /** Each cell's pencil marks, in order */
  notes: number[][]
}

/** A game as plain JSON. Undo history isn't kept. */
export interface SavedGame {
  difficulty: Difficulty
  givens: string
  values: string
  notes: number[][]
  elapsed: number
  checks: number
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

const isNotes = (value: unknown): value is number[][] =>
  Array.isArray(value) && value.length === 81 && value.every((marks) =>
    Array.isArray(marks) && new Set(marks).size === marks.length &&
    marks.every((digit: unknown) => DIGITS.some((known) => known === digit)));

export class Game {
  readonly difficulty: Difficulty;
  readonly givens: Grid;
  readonly solution: Grid;
  readonly timer: Timer;
  private position: Position;
  private readonly undoStack: Position[] = [];
  private redoStack: Position[] = [];
  private checkCount: number;

  constructor (difficulty: Difficulty, givens: Grid, timer = new Timer(), position?: Position, checks = 0) {
    const solutions = findSolutions(givens);
    if (solutions.length !== 1) {
      throw new Error('A puzzle needs exactly one solution');
    }
    this.difficulty = difficulty;
    this.givens = [...givens];
    this.solution = solutions[0];
    this.timer = timer;
    this.position = position ?? { values: [...givens], notes: CELLS.map(() => []) };
    this.checkCount = checks;
  }

  static create (difficulty: Difficulty, random: Random = Math.random): Game {
    const choices = puzzles[difficulty];
    return new Game(difficulty, vary(parseGrid(choices[Math.floor(random() * choices.length)]), random));
  }

  /** Picks up a saved game, paused. Null if it isn't one, or has been damaged. */
  static restore (saved: unknown): Game | null {
    try {
      const { difficulty, givens, values, notes, elapsed, checks } = saved as SavedGame;
      if (!DIFFICULTIES.includes(difficulty) || !isNotes(notes) || !isCount(elapsed) || !isCount(checks)) {
        return null;
      }
      const start = parseGrid(givens);
      const position = { values: parseGrid(values), notes };
      if (start.some((digit, cell) => digit !== 0 && digit !== position.values[cell])) {
        return null;
      }
      return new Game(difficulty, start, new Timer(elapsed), position, checks);
    } catch {
      return null;
    }
  }

  save (): SavedGame {
    return {
      difficulty: this.difficulty,
      givens: formatGrid(this.givens),
      values: formatGrid(this.position.values),
      notes: this.position.notes,
      elapsed: this.timer.elapsed,
      checks: this.checkCount
    };
  }

  get values (): Readonly<Grid> {
    return this.position.values;
  }

  get notes (): ReadonlyArray<readonly number[]> {
    return this.position.notes;
  }

  get checks (): number {
    return this.checkCount;
  }

  get canUndo (): boolean {
    return !this.solved && this.undoStack.length > 0;
  }

  get canRedo (): boolean {
    return !this.solved && this.redoStack.length > 0;
  }

  get solved (): boolean {
    return this.values.every((digit, cell) => digit === this.solution[cell]);
  }

  /** What the game is worth if it's finished now */
  get score (): number {
    return scoreFor(this.difficulty, this.timer.elapsed, this.checkCount);
  }

  /** Cells that repeat a digit in their row, column or box */
  get conflicts (): number[] {
    return conflicts(this.position.values);
  }

  isGiven (cell: number): boolean {
    return this.givens[cell] !== 0;
  }

  /** How many of a digit are still to be placed; never below zero, even with too many */
  remaining (digit: number): number {
    return Math.max(0, 9 - this.values.filter((value) => value === digit).length);
  }

  /**
   * Fills a cell and rubs out that digit's pencil marks around it. Returns the rows, columns
   * and boxes this completed, or null if nothing changed.
   */
  place (cell: number, digit: number): number[][] | null {
    if (!this.canEdit(cell) || this.values[cell] === digit) {
      return null;
    }
    this.change(({ values, notes }) => {
      values[cell] = digit;
      notes[cell] = [];
      for (const peer of peers[cell]) {
        notes[peer] = notes[peer].filter((mark) => mark !== digit);
      }
    });
    if (this.solved) {
      this.timer.pause();
    }
    return units.filter((unit) => unit.includes(cell) &&
      new Set(unit.map((other) => this.values[other]).filter((value) => value !== 0)).size === 9);
  }

  /** Adds or removes a pencil mark in an empty cell. Returns whether anything changed. */
  toggleNote (cell: number, digit: number): boolean {
    if (!this.canEdit(cell) || this.values[cell] !== 0) {
      return false;
    }
    this.change(({ notes }) => {
      notes[cell] = notes[cell].includes(digit)
        ? notes[cell].filter((mark) => mark !== digit)
        : [...notes[cell], digit].sort((a, b) => a - b);
    });
    return true;
  }

  /** Clears a cell's digit or pencil marks. Returns whether anything changed. */
  erase (cell: number): boolean {
    if (!this.canEdit(cell) || (this.values[cell] === 0 && this.notes[cell].length === 0)) {
      return false;
    }
    this.change(({ values, notes }) => {
      values[cell] = 0;
      notes[cell] = [];
    });
    return true;
  }

  undo (): boolean {
    return this.canUndo && this.travel(this.undoStack, this.redoStack);
  }

  redo (): boolean {
    return this.canRedo && this.travel(this.redoStack, this.undoStack);
  }

  /** The cells filled in wrongly. Asking costs points. */
  check (): number[] {
    if (!this.solved) {
      this.checkCount++;
    }
    return CELLS.filter((cell) => this.values[cell] !== 0 && this.values[cell] !== this.solution[cell]);
  }

  private canEdit (cell: number): boolean {
    return !this.isGiven(cell) && !this.solved;
  }

  private change (edit: (position: Position) => void): void {
    this.undoStack.push(this.position);
    this.redoStack = [];
    // Edits replace a cell's marks rather than altering them, so a shallow copy will do
    this.position = { values: [...this.position.values], notes: [...this.position.notes] };
    edit(this.position);
  }

  private travel (from: Position[], to: Position[]): boolean {
    const position = from.pop();
    if (position === undefined) {
      return false;
    }
    to.push(this.position);
    this.position = position;
    return true;
  }
}
