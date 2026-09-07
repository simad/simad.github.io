import assert from 'node:assert/strict';
import test from 'node:test';

const themeModule = await import('../src/_scripts/theme.js').catch(() => ({}));
const themeToggleLabel = themeModule.themeToggleLabel ?? (() => {
  assert.fail('themeToggleLabel is not implemented');
});

test('theme toggle label describes its state and next action', () => {
  assert.equal(
    themeToggleLabel('auto'),
    'Theme follows system. Switch to dark theme.',
  );
  assert.equal(
    themeToggleLabel('dark'),
    'Dark theme active. Switch to light theme.',
  );
  assert.equal(
    themeToggleLabel('light'),
    'Light theme active. Follow system theme.',
  );
});
