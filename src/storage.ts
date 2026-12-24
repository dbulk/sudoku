import { Store } from '@dbulk/game-shell';
import { Game } from './game.ts';

export const store = new Store('sudoku:');

export const loadGame = (): Game | null => Game.restore(store.load('game'));

export const saveGame = (game: Game): void => { store.save('game', game.save()); };
