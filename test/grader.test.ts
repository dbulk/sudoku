import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attemptPuzzle } from '../src/generator.ts';
import { DIFFICULTIES, grade } from '../src/grader.ts';
import { parseGrid } from '../src/grid.ts';
import { puzzles } from '../src/puzzles.ts';
import { findSolutions, isUnique } from '../src/solver.ts';
import { type Technique, TECHNIQUES } from '../src/techniques.ts';
import { seeded } from './random.ts';

test('a puzzle that needs guessing, or has no single solution, gets no grade', () => {
  // "AI Escargot", which is beyond these techniques
  const escargot = parseGrid('100007090030020008009600500005300900010080002600004000300000010040000007007000300');
  assert.ok(isUnique(escargot));
  assert.equal(grade(escargot), null);
  assert.equal(grade(parseGrid('.'.repeat(81))), null);
  assert.equal(grade(parseGrid('55' + '.'.repeat(79))), null);
});

test('every shipped puzzle is unique, symmetrical and in the right place', () => {
  for (const difficulty of DIFFICULTIES) {
    assert.ok(puzzles[difficulty].length > 0);
    assert.equal(new Set(puzzles[difficulty]).size, puzzles[difficulty].length);
    for (const text of puzzles[difficulty]) {
      const puzzle = parseGrid(text);
      assert.ok(isUnique(puzzle), text);
      assert.equal(grade(puzzle)?.difficulty, difficulty, text);
      assert.ok(puzzle.every((digit, cell) => (digit === 0) === (puzzle[80 - cell] === 0)), text);
    }
  }
});

test('no technique ever contradicts the solution, and all of them get used', () => {
  const used = new Set<Technique>();
  for (const text of Object.values(puzzles).flat()) {
    const puzzle = parseGrid(text);
    const [solution] = findSolutions(puzzle);
    for (const { technique, place, eliminate } of grade(puzzle)?.steps ?? []) {
      used.add(technique);
      assert.ok(place !== undefined || eliminate.length > 0);
      assert.ok(place === undefined || solution[place.cell] === place.digit, `${technique}: ${text}`);
      assert.ok(eliminate.every(({ cell, digit }) => solution[cell] !== digit), `${technique}: ${text}`);
    }
  }
  assert.deepEqual(TECHNIQUES.filter((technique) => !used.has(technique)), []);
});

test('the same random numbers make the same puzzle', () => {
  assert.deepEqual(attemptPuzzle('easy', seeded(1)), attemptPuzzle('easy', seeded(1)));
});
