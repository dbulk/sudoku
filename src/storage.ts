import { Game } from './game.ts';

const KEY = 'sudoku:game';

// Storage can be unavailable (private browsing, blocked cookies) or full. The game
// still plays then; it just won't be there next time.
export function loadGame (): Game | null {
  try {
    return Game.restore(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return null;
  }
}

export function saveGame (game: Game): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(game.save()));
  } catch { /* As above */ }
}
