/** 81 digits in reading order, 0 where the cell is empty */
export type Grid = number[];

export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const CELLS = Array.from({ length: 81 }, (_, cell) => cell);

export const rowOf = (cell: number): number => Math.floor(cell / 9);
export const colOf = (cell: number): number => cell % 9;
export const boxOf = (cell: number): number => Math.floor(rowOf(cell) / 3) * 3 + Math.floor(colOf(cell) / 3);

const group = (unitOf: (cell: number) => number): number[][] =>
  Array.from({ length: 9 }, (_, unit) => CELLS.filter((cell) => unitOf(cell) === unit));

export const rows = group(rowOf);
export const cols = group(colOf);
export const boxes = group(boxOf);
export const units = [...boxes, ...rows, ...cols];

/** The 20 other cells that share a row, column or box with each cell */
export const peers = CELLS.map((cell) => CELLS.filter((other) => other !== cell &&
  (rowOf(other) === rowOf(cell) || colOf(other) === colOf(cell) || boxOf(other) === boxOf(cell))));

/** Reads 81 digits, with 0 or . for empty cells. Whitespace is ignored. */
export function parseGrid (text: string): Grid {
  const compact = text.replace(/\s/g, '');
  if (!/^[0-9.]{81}$/.test(compact)) {
    throw new Error('A grid is 81 digits, with 0 or . for empty cells');
  }
  return [...compact].map((char) => char === '.' ? 0 : Number(char));
}

export const formatGrid = (grid: Grid): string => grid.join('');

/** The filled cells that repeat a digit in their row, column or box */
export const conflicts = (grid: Grid): number[] =>
  CELLS.filter((cell) => grid[cell] !== 0 && peers[cell].some((peer) => grid[peer] === grid[cell]));
