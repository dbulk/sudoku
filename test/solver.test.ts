import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conflicts, formatGrid, parseGrid, peers } from '../src/grid.ts';
import { findSolutions, isUnique } from '../src/solver.ts';

const PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const SOLUTION = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

test('every cell has 20 peers', () => {
  assert.ok(peers.every((list) => list.length === 20));
});

test('solves a known puzzle', () => {
  assert.deepEqual(findSolutions(parseGrid(PUZZLE)).map(formatGrid), [SOLUTION]);
});

test('spots a puzzle with more than one solution', () => {
  assert.equal(isUnique(parseGrid('.'.repeat(81))), false);
  // With every 1 and 2 gone, they can all swap
  const ambiguous = parseGrid(SOLUTION).map((digit) => digit === 1 || digit === 2 ? 0 : digit);
  assert.equal(findSolutions(ambiguous).length, 2);
});

test('a grid that breaks the rules has no solution', () => {
  const grid = parseGrid('55' + '.'.repeat(79));
  assert.deepEqual(conflicts(grid), [0, 1]);
  assert.equal(findSolutions(grid).length, 0);
});

test('rejects text that is not a grid', () => {
  assert.throws(() => parseGrid('123'));
});
