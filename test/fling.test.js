import assert from 'node:assert/strict';
import test from 'node:test';

const flingModule = await import('../src/_scripts/fling.js').catch(() => ({}));
const createFlingDropFrames = flingModule.createFlingDropFrames ?? (() => {
  assert.fail('createFlingDropFrames is not implemented');
});
const getFlingTrigger = flingModule.getFlingTrigger ?? (() => {
  assert.fail('getFlingTrigger is not implemented');
});

test('stickers fling outward and down without flipping direction', () => {
  const leftFrames = createFlingDropFrames(
    { left: 100, top: 300, width: 200 },
    { width: 1000, height: 800 },
  );
  const rightFrames = createFlingDropFrames(
    { left: 700, top: 300, width: 200 },
    { width: 1000, height: 800 },
  );

  assert.equal(leftFrames[1].translate, '-8px -10px');
  assert.equal(leftFrames.at(-1).translate, '-140px 524px');
  assert.equal(leftFrames.at(-1).rotate, '-36deg');
  assert.equal(rightFrames.at(-1).translate, '140px 524px');
  assert.equal(rightFrames.at(-1).rotate, '36deg');
  assert.equal(rightFrames.at(-1).opacity, 0);
});

test('touch uses tap activation even when the device also supports hover', () => {
  assert.equal(getFlingTrigger('touch', true), 'tap');
  assert.equal(getFlingTrigger('mouse', true), 'hover');
  assert.equal(getFlingTrigger('mouse', false), null);
});
