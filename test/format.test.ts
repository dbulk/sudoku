import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatTime, unitName } from '../src/format.ts';
import { units } from '../src/grid.ts';

test('times read like a clock', () => {
  assert.equal(formatTime(999), '0:00');
  assert.equal(formatTime(65_000), '1:05');
  assert.equal(formatTime(3_665_000), '1:01:05');
});

test('every unit has its own name', () => {
  assert.equal(new Set(units.map(unitName)).size, 27);
  assert.equal(unitName(units[0]), 'Box 1');
  assert.equal(unitName(units[26]), 'Column 9');
});
