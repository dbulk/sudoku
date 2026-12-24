import { Scene } from '@dbulk/game-shell';

const STILL = 5; // seconds in
const ACROSS = 7; // cells along the shorter side
const FILLED = 0.5; // of the cells ever have a digit
const PACE = 0.6; // radians a second, of digits coming and going
const LINE = 0.1; // opacity
const DIGIT = 0.16;

/** A number from 0 to 1 that's always the same for a cell */
function chance (cell: number): number {
  const value = Math.sin(cell * 127.1 + 3) * 43758.5;
  return value - Math.floor(value);
}

/** The digit of a solved grid, going on forever */
const digitAt = (row: number, column: number): number => (row % 3 * 3 + Math.floor(row / 3) + column) % 9 + 1;

/** A large faint grid behind the start screen, with digits coming and going */
export function makeGrid (): Scene {
  return new Scene(STILL, (context, width, height, time) => {
    const cell = Math.min(width, height) / ACROSS;
    context.fillStyle = context.strokeStyle = getComputedStyle(context.canvas).color;
    context.font = `500 ${cell * 0.55}px system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    context.globalAlpha = LINE;
    for (let i = 0; i * cell <= Math.max(width, height); i++) {
      context.lineWidth = i % 3 === 0 ? 3 : 1;
      context.beginPath();
      context.moveTo(i * cell, 0);
      context.lineTo(i * cell, height);
      context.moveTo(0, i * cell);
      context.lineTo(width, i * cell);
      context.stroke();
    }

    for (let row = 0; row * cell < height; row++) {
      for (let column = 0; column * cell < width; column++) {
        const id = row * 31 + column;
        const strength = Math.sin(time * PACE + id * 2.4);
        if (chance(id) < FILLED && strength > 0) {
          context.globalAlpha = DIGIT * strength;
          context.fillText(String(digitAt(row, column)), (column + 0.5) * cell, (row + 0.53) * cell);
        }
      }
    }
  });
}
