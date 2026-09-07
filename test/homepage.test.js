import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import test, { after, before } from 'node:test';

const outputDirectory = mkdtempSync(join(tmpdir(), 'silvia-coffee-homepage-'));
let homepage;

before(() => {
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
  homepage = readFileSync(join(outputDirectory, 'index.html'), 'utf8');
});

after(() => rmSync(outputDirectory, { recursive: true, force: true }));

test('DuckDuckGo link has a text label instead of an emoji', () => {
  const link = homepage.match(
    /<a[^>]+href="https:\/\/duckduckgo\.com\/"[^>]*>([\s\S]*?)<\/a>/,
  );

  assert.ok(link, 'DuckDuckGo link was not rendered');
  assert.match(link[1], />DuckDuckGo</);
  assert.doesNotMatch(link[1], /🦆/);
});

test('theme control is a labelled button', () => {
  assert.match(
    homepage,
    /<button[^>]+id="dark-mode-toggle"[^>]+aria-label="[^"]+"[^>]*>/,
  );
  assert.doesNotMatch(homepage, /<div[^>]+id="dark-mode-toggle"/);
});

test('email address is not emitted as a plain-text address', () => {
  assert.doesNotMatch(homepage, /hi@silvia\.coffee/);
});

test('hero opens with a friendly first-name introduction', () => {
  assert.match(
    homepage,
    />Hi, I'm<\/div>\s*<div[^>]*>Silvia!<\/div>/,
  );
  assert.doesNotMatch(homepage, />Mandalá<\/div>/);
});
