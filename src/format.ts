import { boxes, boxOf, colOf, rowOf, rows } from './grid.ts';

/** 65000 is 1:05, and an hour on is 1:01:05 */
export function formatTime (elapsed: number): string {
  const seconds = Math.floor(elapsed / 1000);
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  if (parts[0] === 0) {
    parts.shift();
  }
  return parts.map((part, i) => i === 0 ? String(part) : String(part).padStart(2, '0')).join(':');
}

/** What to call a row, column or box out loud */
export function unitName (unit: number[]): string {
  if (unit === rows[rowOf(unit[0])]) {
    return `Row ${rowOf(unit[0]) + 1}`;
  }
  return unit === boxes[boxOf(unit[0])] ? `Box ${boxOf(unit[0]) + 1}` : `Column ${colOf(unit[0]) + 1}`;
}
