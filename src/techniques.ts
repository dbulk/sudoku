import { boxes, boxOf, CELLS, colOf, cols, DIGITS, type Grid, peers, rowOf, rows, units } from './grid.ts';

export interface Mark {
  cell: number
  digit: number
}

/** One deduction: either a digit to place, or candidates that can be ruled out */
export interface Step {
  technique: Technique
  /** The cells and digits that justify it */
  cells: number[]
  digits: number[]
  place?: Mark
  eliminate: Mark[]
}

/** The digits still possible in each cell; empty for filled cells */
export type Candidates = Array<Set<number>>;

type Reason = Omit<Step, 'technique'>;
type Finder = (candidates: Candidates) => Reason | null;

export function candidatesOf (grid: Grid): Candidates {
  return CELLS.map((cell) => {
    const used = new Set(peers[cell].map((peer) => grid[peer]));
    return new Set(grid[cell] === 0 ? DIGITS.filter((digit) => !used.has(digit)) : []);
  });
}

/** Updates the grid and candidates with what a step found */
export function applyStep (grid: Grid, candidates: Candidates, { place, eliminate }: Step): void {
  if (place !== undefined) {
    grid[place.cell] = place.digit;
    candidates[place.cell].clear();
    for (const peer of peers[place.cell]) {
      candidates[peer].delete(place.digit);
    }
  }
  for (const { cell, digit } of eliminate) {
    candidates[cell].delete(digit);
  }
}

const cellsWith = (candidates: Candidates, unit: number[], digit: number): number[] =>
  unit.filter((cell) => candidates[cell].has(digit));

/** The marks for these digits that are actually there to remove */
const marksIn = (candidates: Candidates, cells: number[], digits: number[]): Mark[] =>
  cells.flatMap((cell) => digits.filter((digit) => candidates[cell].has(digit)).map((digit) => ({ cell, digit })));

function combinations<T> (items: readonly T[], size: number): T[][] {
  if (size === 0) {
    return [[]];
  }
  return items.flatMap((item, i) => combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]));
}

const unique = (items: number[]): number[] => [...new Set(items)];

/** The only place left for a digit in one of these units */
const hiddenSingle = (within: number[][]): Finder => (candidates) => {
  for (const unit of within) {
    for (const digit of DIGITS) {
      const places = cellsWith(candidates, unit, digit);
      if (places.length === 1) {
        return { cells: unit, digits: [digit], place: { cell: places[0], digit }, eliminate: [] };
      }
    }
  }
  return null;
};

/** The only digit left for a cell */
const nakedSingle: Finder = (candidates) => {
  const cell = CELLS.find((cell) => candidates[cell].size === 1);
  if (cell === undefined) {
    return null;
  }
  const [digit] = candidates[cell];
  return { cells: [cell], digits: [digit], place: { cell, digit }, eliminate: [] };
};

/** A digit confined to where a box and a line cross can't be elsewhere in either */
const lockedCandidates: Finder = (candidates) => {
  for (const digit of DIGITS) {
    for (const unit of units) {
      const places = cellsWith(candidates, unit, digit);
      if (places.length < 2) {
        continue;
      }
      for (const other of [boxes[boxOf(places[0])], rows[rowOf(places[0])], cols[colOf(places[0])]]) {
        if (other === unit || !places.every((cell) => other.includes(cell))) {
          continue;
        }
        const eliminate = marksIn(candidates, other.filter((cell) => !unit.includes(cell)), [digit]);
        if (eliminate.length > 0) {
          return { cells: places, digits: [digit], eliminate };
        }
      }
    }
  }
  return null;
};

/** N cells in a unit with only N digits between them: no other cell there can have those */
const nakedSubset = (size: number): Finder => (candidates) => {
  for (const unit of units) {
    const small = unit.filter((cell) => candidates[cell].size > 0 && candidates[cell].size <= size);
    for (const cells of combinations(small, size)) {
      const digits = unique(cells.flatMap((cell) => [...candidates[cell]]));
      if (digits.length !== size) {
        continue;
      }
      const eliminate = marksIn(candidates, unit.filter((cell) => !cells.includes(cell)), digits);
      if (eliminate.length > 0) {
        return { cells, digits, eliminate };
      }
    }
  }
  return null;
};

/** N digits in a unit with only N cells between them: those cells can't have any other digit */
const hiddenSubset = (size: number): Finder => (candidates) => {
  for (const unit of units) {
    const scarce = DIGITS.filter((digit) => {
      const count = cellsWith(candidates, unit, digit).length;
      return count > 0 && count <= size;
    });
    for (const digits of combinations<number>(scarce, size)) {
      const cells = unique(digits.flatMap((digit) => cellsWith(candidates, unit, digit)));
      if (cells.length !== size) {
        continue;
      }
      const eliminate = marksIn(candidates, cells, DIGITS.filter((digit) => !digits.includes(digit)));
      if (eliminate.length > 0) {
        return { cells, digits, eliminate };
      }
    }
  }
  return null;
};

/** A digit that N parallel lines confine to the same N crossing lines: X-wing (2), swordfish (3) */
const fish = (size: number): Finder => (candidates) => {
  for (const digit of DIGITS) {
    for (const { lines, crossing, crossOf } of [
      { lines: rows, crossing: cols, crossOf: colOf },
      { lines: cols, crossing: rows, crossOf: rowOf }
    ]) {
      const found = lines.map((line) => cellsWith(candidates, line, digit))
        .filter((places) => places.length >= 2 && places.length <= size);
      for (const chosen of combinations(found, size)) {
        const cells = chosen.flat();
        const covers = unique(cells.map(crossOf));
        if (covers.length !== size) {
          continue;
        }
        const others = covers.flatMap((cover) => crossing[cover]).filter((cell) => !cells.includes(cell));
        const eliminate = marksIn(candidates, others, [digit]);
        if (eliminate.length > 0) {
          return { cells, digits: [digit], eliminate };
        }
      }
    }
  }
  return null;
};

/** A pivot XY that sees XZ and YZ: one of those two is Z, so nothing that sees both can be */
const xyWing: Finder = (candidates) => {
  for (const pivot of CELLS.filter((cell) => candidates[cell].size === 2)) {
    const [x, y] = candidates[pivot];
    const wings = peers[pivot].filter((cell) => candidates[cell].size === 2);
    for (const first of wings.filter((cell) => candidates[cell].has(x) && !candidates[cell].has(y))) {
      const [z] = [...candidates[first]].filter((digit) => digit !== x);
      for (const second of wings.filter((cell) => candidates[cell].has(y) && candidates[cell].has(z))) {
        const seen = peers[first].filter((cell) => cell !== pivot && peers[second].includes(cell));
        const eliminate = marksIn(candidates, seen, [z]);
        if (eliminate.length > 0) {
          return { cells: [pivot, first, second], digits: [x, y, z], eliminate };
        }
      }
    }
  }
  return null;
};

// Easiest first: a puzzle is as hard as the hardest one it can't be solved without
const FINDERS = {
  'hidden single in a box': hiddenSingle(boxes),
  'hidden single in a line': hiddenSingle([...rows, ...cols]),
  'naked single': nakedSingle,
  'locked candidates': lockedCandidates,
  'naked pair': nakedSubset(2),
  'hidden pair': hiddenSubset(2),
  'naked triple': nakedSubset(3),
  'hidden triple': hiddenSubset(3),
  'X-wing': fish(2),
  'XY-wing': xyWing,
  swordfish: fish(3)
};

export type Technique = keyof typeof FINDERS;
export const TECHNIQUES = Object.keys(FINDERS) as Technique[];

/** The easiest deduction available, or null when none of the techniques gets any further */
export function nextStep (candidates: Candidates): Step | null {
  for (const technique of TECHNIQUES) {
    const reason = FINDERS[technique](candidates);
    if (reason !== null) {
      return { technique, ...reason };
    }
  }
  return null;
}
