import { boxOf, CELLS, colOf, conflicts, DIGITS, type Grid, rowOf } from './grid.ts';

/**
 * Finds up to `limit` solutions by brute force; two are enough to show that a puzzle
 * isn't unique. Digits are tried in the order given, so shuffling them gives a random grid.
 */
export function findSolutions (puzzle: Grid, limit = 2, digits: readonly number[] = DIGITS): Grid[] {
  const solutions: Grid[] = [];
  if (conflicts(puzzle).length > 0) {
    return solutions;
  }
  const grid = [...puzzle];
  // The digits used in each row, column and box, as bits
  const inRow = new Array<number>(9).fill(0);
  const inCol = new Array<number>(9).fill(0);
  const inBox = new Array<number>(9).fill(0);

  const toggle = (cell: number, digit: number): void => {
    inRow[rowOf(cell)] ^= 1 << digit;
    inCol[colOf(cell)] ^= 1 << digit;
    inBox[boxOf(cell)] ^= 1 << digit;
  };
  for (const cell of CELLS) {
    if (grid[cell] !== 0) {
      toggle(cell, grid[cell]);
    }
  }

  const search = (): void => {
    // Branch on the empty cell with the fewest options
    let best = -1;
    let bestOptions: number[] = [];
    for (const cell of CELLS) {
      if (grid[cell] !== 0) {
        continue;
      }
      const used = inRow[rowOf(cell)] | inCol[colOf(cell)] | inBox[boxOf(cell)];
      const options = digits.filter((digit) => (used & (1 << digit)) === 0);
      if (best === -1 || options.length < bestOptions.length) {
        best = cell;
        bestOptions = options;
        if (options.length < 2) {
          break;
        }
      }
    }
    if (best === -1) {
      solutions.push([...grid]);
      return;
    }
    for (const digit of bestOptions) {
      grid[best] = digit;
      toggle(best, digit);
      search();
      toggle(best, digit);
      grid[best] = 0;
      if (solutions.length >= limit) {
        return;
      }
    }
  };
  search();
  return solutions;
}

export const isUnique = (puzzle: Grid): boolean => findSolutions(puzzle).length === 1;
