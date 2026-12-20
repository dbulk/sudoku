import { CELLS, colOf, DIGITS, type Grid, rowOf } from './grid.ts';
import { type Random, shuffle } from './random.ts';

/**
 * The same puzzle in disguise: digits swapped for each other, and the grid turned or
 * flipped. It stays just as hard and keeps its symmetry.
 */
export function vary (puzzle: Grid, random: Random): Grid {
  const digits = [0, ...shuffle(DIGITS, random)];
  const [flipRows, flipCols, transpose] = [random(), random(), random()].map((value) => value < 0.5);
  return CELLS.map((cell) => {
    const row = flipRows ? 8 - rowOf(cell) : rowOf(cell);
    const col = flipCols ? 8 - colOf(cell) : colOf(cell);
    return digits[puzzle[transpose ? col * 9 + row : row * 9 + col]];
  });
}
