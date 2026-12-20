import { CELLS, DIGITS, type Grid } from './grid.ts';
import { DIFFICULTIES, type Difficulty, grade } from './grader.ts';
import { findSolutions } from './solver.ts';

type Random = () => number;

/** Where to stop removing clues. Easier puzzles keep more, so there's more to go on. */
const FEWEST_CLUES: Record<Difficulty, number> = { easy: 36, medium: 30, hard: 26, expert: 22 };

function shuffle<T> (items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function randomSolution (random: Random): Grid {
  const grid = new Array<number>(81).fill(0);
  // A random first row makes the shuffled digit order matter less
  shuffle(DIGITS, random).forEach((digit, cell) => { grid[cell] = digit; });
  return findSolutions(grid, 1, shuffle(DIGITS, random))[0];
}

/**
 * One attempt at a puzzle: clears pairs of opposite cells from a full grid for as long as it
 * stays solvable at this difficulty. Null if it came out easier than asked for.
 */
export function attemptPuzzle (difficulty: Difficulty, random: Random): Grid | null {
  const puzzle = randomSolution(random);
  const limit = DIFFICULTIES.indexOf(difficulty);
  let clues = 81;
  let reached: Difficulty | null = null;
  for (const cell of shuffle(CELLS.slice(0, 41), random)) {
    const pair = [...new Set([cell, 80 - cell])];
    if (clues - pair.length < FEWEST_CLUES[difficulty]) {
      continue;
    }
    const removed = pair.map((other) => puzzle[other]);
    pair.forEach((other) => { puzzle[other] = 0; });
    const result = grade(puzzle);
    if (result !== null && DIFFICULTIES.indexOf(result.difficulty) <= limit) {
      clues -= pair.length;
      reached = result.difficulty;
    } else {
      pair.forEach((other, i) => { puzzle[other] = removed[i]; });
    }
  }
  return reached === difficulty ? puzzle : null;
}
