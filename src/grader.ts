import { conflicts, type Grid } from './grid.ts';
import { applyStep, candidatesOf, nextStep, type Step, type Technique, TECHNIQUES } from './techniques.ts';

export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const;
export type Difficulty = typeof DIFFICULTIES[number];

/** The hardest technique that each difficulty can ask for */
const HARDEST: Record<Difficulty, Technique> = {
  easy: 'hidden single in a line',
  medium: 'locked candidates',
  hard: 'hidden triple',
  expert: 'swordfish'
};

export interface Grade {
  difficulty: Difficulty
  hardest: Technique
  steps: Step[]
}

/**
 * Solves a puzzle the way a person would, always taking the easiest step, and grades it by
 * the hardest one needed. Null if it can't be solved without guessing, which includes any
 * puzzle with no solution or more than one.
 */
export function grade (puzzle: Grid): Grade | null {
  if (conflicts(puzzle).length > 0) {
    return null;
  }
  const grid = [...puzzle];
  const candidates = candidatesOf(grid);
  const steps: Step[] = [];
  let hardest = 0;
  while (grid.includes(0)) {
    const step = nextStep(candidates);
    if (step === null) {
      return null;
    }
    applyStep(grid, candidates, step);
    steps.push(step);
    hardest = Math.max(hardest, TECHNIQUES.indexOf(step.technique));
  }
  const difficulty = DIFFICULTIES.find((name) => hardest <= TECHNIQUES.indexOf(HARDEST[name])) ?? 'expert';
  return { difficulty, hardest: TECHNIQUES[hardest], steps };
}
