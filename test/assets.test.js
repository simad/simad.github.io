import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

test('Eleventy publishes every source image under /assets', t => {
  const outputDirectory = mkdtempSync(join(tmpdir(), 'silvia-coffee-assets-'));
  t.after(() => rmSync(outputDirectory, { recursive: true, force: true }));

  const build = spawnSync(
    process.execPath,
    [
      'node_modules/@11ty/eleventy/cmd.cjs',
      '--quiet',
      `--output=${outputDirectory}`,
    ],
    { cwd: process.cwd(), encoding: 'utf8' },
  );

  assert.equal(build.status, 0, build.stderr);

  const sourceImages = listFiles('src/_images');
  for (const image of sourceImages) {
    assert.ok(
      existsSync(join(outputDirectory, 'assets', image)),
      `${image} was not published to /assets`,
    );
  }
});

function listFiles(directory, relativeDirectory = '') {
  return readdirSync(join(directory, relativeDirectory), { withFileTypes: true })
    .flatMap(entry => {
      const relativePath = join(relativeDirectory, entry.name);
      return entry.isDirectory()
        ? listFiles(directory, relativePath)
        : [relativePath];
    });
}
