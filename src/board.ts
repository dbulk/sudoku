import { el, reducedMotion } from '@dbulk/game-shell';
import type { Game } from './game.ts';
import { CELLS, colOf, DIGITS, peers, rowOf, rows } from './grid.ts';

const RIPPLE_STEP = 45;
const RIPPLE_LENGTH = 450;

/** The 9x9 grid. One cell is selected at a time, and it's the only one in the tab order. */
export class Board {
  readonly element = el('div', { className: 'board', role: 'grid', ariaLabel: 'Sudoku board' });
  selected = 0;
  private readonly cells: HTMLElement[];
  private readonly onSelect: () => void;

  constructor (onSelect: () => void) {
    this.onSelect = onSelect;
    this.cells = CELLS.map((cell) => {
      const element = el('div', { className: 'cell', role: 'gridcell', tabIndex: -1 });
      element.addEventListener('focus', () => {
        if (this.selected !== cell) {
          this.selected = cell;
          this.onSelect();
        }
      });
      return element;
    });
    this.element.append(...rows.map((row) =>
      el('div', { className: 'row', role: 'row' }, ...row.map((cell) => this.cells[cell]))));
  }

  focus (): void {
    this.cells[this.selected].focus({ preventScroll: true });
  }

  /** Moves the selection, stopping at the edges */
  move (rowStep: number, colStep: number): void {
    const clamp = (value: number): number => Math.min(8, Math.max(0, value));
    const target = clamp(rowOf(this.selected) + rowStep) * 9 + clamp(colOf(this.selected) + colStep);
    this.cells[target].focus({ preventScroll: true });
  }

  render (game: Game, wrong: ReadonlySet<number>): void {
    const conflicts = new Set(game.conflicts);
    const active = game.values[this.selected];
    for (const cell of CELLS) {
      const element = this.cells[cell];
      const digit = game.values[cell];
      const notes = game.notes[cell];
      const given = game.isGiven(cell);
      const problem = wrong.has(cell) ? 'wrong' : conflicts.has(cell) ? 'conflict' : '';

      const content = digit !== 0
        ? [el('span', { className: 'digit' }, String(digit))]
        : notes.length === 0
          ? []
          : [el('span', { className: 'notes' },
              ...DIGITS.map((mark) => el('i', { className: mark === active ? 'match' : '' }, notes.includes(mark) ? String(mark) : '')))];
      element.replaceChildren(...content);

      element.tabIndex = cell === this.selected ? 0 : -1;
      element.ariaSelected = String(cell === this.selected);
      element.ariaReadOnly = String(given);
      element.ariaLabel = [
        `Row ${rowOf(cell) + 1}, column ${colOf(cell) + 1}`,
        digit !== 0 ? String(digit) : 'empty',
        given ? 'clue' : '',
        notes.length > 0 ? `notes ${notes.join(' ')}` : '',
        problem
      ].filter(Boolean).join(', ');

      element.classList.toggle('given', given);
      element.classList.toggle('problem', problem !== '');
      element.classList.toggle('selected', cell === this.selected);
      element.classList.toggle('same', digit !== 0 && digit === active);
      element.classList.toggle('peer', peers[this.selected].includes(cell));
    }
  }

  /** A little bounce for a digit that was just placed */
  pop (cell: number): void {
    if (!reducedMotion()) {
      this.cells[cell].firstElementChild?.animate(
        [{ transform: 'scale(.6)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 180);
    }
  }

  /** Sends a wave of color out from one cell across others. Returns how long it takes. */
  ripple (from: number, cells: Iterable<number>): number {
    const still = reducedMotion();
    let longest = 0;
    for (const cell of cells) {
      const distance = Math.hypot(rowOf(cell) - rowOf(from), colOf(cell) - colOf(from));
      const timing = { duration: RIPPLE_LENGTH, delay: still ? 0 : distance * RIPPLE_STEP, easing: 'ease-out' };
      longest = Math.max(longest, timing.delay + RIPPLE_LENGTH);
      const element = this.cells[cell];
      // Only the middle keyframe is given, so it starts from and returns to the cell's own color
      element.animate([{ background: 'var(--win)', offset: 0.3 }], timing);
      if (!still) {
        element.firstElementChild?.animate([{ transform: 'scale(1.35)', offset: 0.3 }], timing);
      }
    }
    return longest;
  }
}
