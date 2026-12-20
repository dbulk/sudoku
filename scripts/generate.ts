// Writes a fresh set of graded puzzles to src/puzzles.ts.
//   npm run generate              300 of each difficulty
//   npm run generate -- <count>   that many of each
import { writeFile } from 'node:fs/promises';
import { attemptPuzzle } from '../src/generator.ts';
import { DIFFICULTIES } from '../src/grader.ts';
import { formatGrid } from '../src/grid.ts';

const count = Number(process.argv[2] ?? 300);
if (!Number.isInteger(count) || count < 1) {
  throw new Error('usage: npm run generate -- <count>');
}

let source = `// Made by scripts/generate.ts; don't edit
import type { Difficulty } from './grader.ts';

export const puzzles: Record<Difficulty, string[]> = {
`;
for (const difficulty of DIFFICULTIES) {
  const found = new Set<string>();
  let attempts = 0;
  while (found.size < count) {
    attempts++;
    const puzzle = attemptPuzzle(difficulty, Math.random);
    if (puzzle !== null) {
      found.add(formatGrid(puzzle));
    }
  }
  console.log(`${difficulty}: ${count} puzzles from ${attempts} attempts`);
  const last = difficulty === DIFFICULTIES[DIFFICULTIES.length - 1];
  source += `  ${difficulty}: [\n${[...found].map((puzzle) => `    '${puzzle}'`).join(',\n')}\n  ]${last ? '' : ','}\n`;
}
await writeFile(new URL('../src/puzzles.ts', import.meta.url), source + '};\n');
