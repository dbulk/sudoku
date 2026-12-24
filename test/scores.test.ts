import { MyScores } from '@dbulk/game-shell';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DIFFICULTIES } from '../src/grader.ts';
import { scoreFor } from '../src/score.ts';
import { store } from '../src/storage.ts';

test('scores from earlier versions are still there', () => {
  const items: Record<string, string> = { 'sudoku:mine:easy': '[{"score":1820,"at":1766400000000}]' };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (key: string) => items[key] ?? null } });
  assert.equal(new MyScores(store, 'mine:easy').best, 1820);
});

test('scores.json has a board for each difficulty, topped by an instant solve', () => {
  const { boards } = JSON.parse(readFileSync(new URL('../src/public/scores.json', import.meta.url), 'utf8'));
  // No perSecond: a saved game can be resumed, so the time since it started says little
  assert.deepEqual(boards, Object.fromEntries(DIFFICULTIES.map((level) => [level, { most: scoreFor(level, 0, 0) }])));
});
