import { Game } from './game.ts';

const PREFIX = 'sudoku:';

// Storage can be unavailable (private browsing, blocked cookies) or full. The game
// still plays then; it just won't be there next time.
export function load (key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null');
  } catch {
    return null;
  }
}

export function save (key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* As above */ }
}

export const loadGame = (): Game | null => Game.restore(load('game'));

export const saveGame = (game: Game): void => { save('game', game.save()); };
