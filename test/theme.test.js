import assert from 'node:assert/strict';
import test from 'node:test';
import { label, next } from '../src/_scripts/theme.js';

test('three clicks go through every theme, starting with one that looks different', () => {
  for (const systemIsDark of [true, false]) {
    const first = next('auto', systemIsDark);
    const second = next(first, systemIsDark);
    assert.equal(first, systemIsDark ? 'light' : 'dark');
    assert.deepEqual([first, second].sort(), ['dark', 'light']);
    assert.equal(next(second, systemIsDark), 'auto');
  }
});

test('theme label describes its state and next action', () => {
  assert.equal(label('auto', false), 'Theme: Cappuccino, same as your system. Change to Espresso, dark.');
  assert.equal(label('light', false), 'Theme: Latte, light. Change to Cappuccino, same as your system.');
});
