import type { Difficulty } from './grader.ts';

const MINUTE = 60_000;

/** Points for finishing, and how long until the time bonus runs out */
const REWARDS: Record<Difficulty, { points: number, bonusTime: number }> = {
  easy: { points: 1000, bonusTime: 15 * MINUTE },
  medium: { points: 2000, bonusTime: 25 * MINUTE },
  hard: { points: 3000, bonusTime: 40 * MINUTE },
  expert: { points: 5000, bonusTime: 60 * MINUTE }
};

/**
 * A finished game's score. The time bonus starts out worth as much as finishing and shrinks
 * to nothing; each check costs a tenth of what finishing is worth.
 */
export function scoreFor (difficulty: Difficulty, elapsed: number, checks: number): number {
  const { points, bonusTime } = REWARDS[difficulty];
  const bonus = points * Math.max(0, 1 - elapsed / bonusTime);
  return Math.max(0, Math.round(points + bonus - checks * points / 10));
}
