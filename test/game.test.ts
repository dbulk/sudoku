import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game.ts';
import { DIFFICULTIES, grade } from '../src/grader.ts';
import { CELLS, cols, parseGrid, rows } from '../src/grid.ts';
import { puzzles } from '../src/puzzles.ts';
import { scoreFor } from '../src/score.ts';
import { Timer } from '../src/timer.ts';
import { vary } from '../src/variation.ts';
import { seeded } from './random.ts';

// The top left cells are 5 3 . / 6 . . / . 9 8, and the solution's first row is 534678912
const PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const newGame = (timer?: Timer): Game => new Game('easy', parseGrid(PUZZLE), timer);

function solve (game: Game, except: number[] = []): void {
  for (const cell of CELLS) {
    if (!except.includes(cell)) {
      game.place(cell, game.solution[cell]);
    }
  }
}

test('clues cannot be changed', () => {
  const game = newGame();
  assert.equal(game.place(0, 1), null);
  assert.equal(game.toggleNote(0, 1), false);
  assert.equal(game.erase(0), false);
  assert.equal(game.canUndo, false);
});

test('placing a digit clears its pencil marks nearby, and undo brings them back', () => {
  const game = newGame();
  game.toggleNote(3, 4);
  game.toggleNote(3, 2);
  game.toggleNote(80 - 9 * 4, 4);
  assert.deepEqual(game.notes[3], [2, 4]);
  game.place(2, 4);
  assert.deepEqual(game.notes[3], [2]);
  assert.ok(game.undo());
  assert.equal(game.values[2], 0);
  assert.deepEqual(game.notes[3], [2, 4]);
  assert.ok(game.redo());
  assert.equal(game.values[2], 4);
  assert.deepEqual(game.notes[3], [2]);
});

test('a new move drops what could be redone', () => {
  const game = newGame();
  game.place(2, 4);
  game.undo();
  game.place(2, 1);
  assert.equal(game.canRedo, false);
  assert.equal(game.redo(), false);
});

test('moves that change nothing are not added to the history', () => {
  const game = newGame();
  game.erase(2);
  assert.equal(game.canUndo, false);
  game.place(2, 4);
  assert.equal(game.place(2, 4), null);
  assert.equal(game.toggleNote(2, 1), false);
  game.undo();
  assert.equal(game.canUndo, false);
});

test('conflicts show at once, but a plain mistake takes a check', () => {
  const game = newGame();
  game.place(2, 5);
  assert.deepEqual(game.conflicts, [0, 2]);
  game.place(2, 1);
  assert.deepEqual(game.conflicts, []);
  assert.deepEqual(game.check(), [2]);
  assert.equal(game.checks, 1);
});

test('reports the units a move completes, unless they have a repeat', () => {
  const game = newGame();
  solve(game, [2, ...cols[2], ...rows[1], ...rows[2]]);
  assert.deepEqual(game.place(2, 1), []); // the row now has two 1s
  assert.deepEqual(game.place(2, 4), [rows[0]]);
});

test('counts the digits left to place', () => {
  const game = newGame();
  assert.equal(game.remaining(5), 6);
  for (const cell of [2, 3, 5, 6, 7, 8, 10]) {
    game.place(cell, 5);
  }
  assert.equal(game.remaining(5), 0);
});

test('solving stops the clock and locks the board', () => {
  let now = 0;
  const game = newGame(new Timer(0, () => now));
  game.timer.start();
  now = 60_000;
  solve(game);
  now = 90_000;
  assert.ok(game.solved);
  assert.equal(game.timer.elapsed, 60_000);
  assert.equal(game.undo(), false);
  assert.equal(game.erase(2), false);
  assert.deepEqual(game.check(), []);
  assert.equal(game.checks, 0);
});

test('the timer leaves out pauses', () => {
  let now = 0;
  const timer = new Timer(500, () => now);
  timer.start();
  now = 1000;
  timer.start(); // already running
  timer.pause();
  now = 5000;
  timer.pause();
  assert.equal(timer.elapsed, 1500);
  timer.start();
  now = 6000;
  assert.equal(timer.elapsed, 2500);
});

test('score falls with time and checks, but never below zero', () => {
  assert.equal(scoreFor('easy', 0, 0), 2000);
  assert.equal(scoreFor('easy', 7.5 * 60_000, 0), 1500);
  assert.equal(scoreFor('easy', 24 * 60 * 60_000, 0), 1000);
  assert.equal(scoreFor('easy', 0, 1), 1900);
  assert.equal(scoreFor('easy', 0, 100), 0);
});

test('a saved game comes back as it was, paused', () => {
  const game = newGame(new Timer(1234));
  game.place(2, 1);
  game.toggleNote(3, 6);
  game.check();
  const restored = Game.restore(JSON.parse(JSON.stringify(game.save())));
  assert.ok(restored !== null);
  assert.deepEqual(restored.save(), game.save());
  assert.equal(restored.timer.running, false);
});

test('damaged saves are refused', () => {
  const saved = newGame().save();
  for (const damage of [
    { difficulty: 'impossible' },
    { givens: '123' },
    { givens: '.'.repeat(81) },
    { values: '1' + PUZZLE.slice(1) },
    { notes: [] },
    { notes: CELLS.map(() => [10]) },
    { elapsed: null },
    { checks: -1 }
  ]) {
    assert.equal(Game.restore({ ...saved, ...damage }), null, JSON.stringify(damage));
  }
  assert.equal(Game.restore(null), null);
  assert.equal(Game.restore('nonsense'), null);
});

test('disguised puzzles are new, and as hard as the original', () => {
  for (const difficulty of DIFFICULTIES) {
    for (let seed = 0; seed < 20; seed++) {
      const puzzle = parseGrid(puzzles[difficulty][seed]);
      const varied = vary(puzzle, seeded(seed));
      assert.notDeepEqual(varied, puzzle);
      assert.equal(grade(varied)?.hardest, grade(puzzle)?.hardest);
    }
    assert.equal(Game.create(difficulty, seeded(1)).difficulty, difficulty);
  }
});
