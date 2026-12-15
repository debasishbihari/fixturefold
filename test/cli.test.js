import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('../cli.js', import.meta.url));

test('reads fixtures from stdin and writes a JSON result', () => {
  const result = spawnSync(process.execPath, [cliPath], {
    input: '[{"id":1},{"id":2},{"id":null}]',
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    fixtures: [{ id: 1 }, { id: null }],
    indices: [0, 2],
    observationCount: 3,
  });
});

test('reads fixtures from a file', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'fixturefold-test-'));
  t.after(() => rmSync(directory, { recursive: true }));
  const file = join(directory, 'fixtures.json');
  writeFileSync(file, '["first","second"]');

  const result = spawnSync(process.execPath, [cliPath, file], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).fixtures, ['first']);
});

test('reports malformed JSON on stderr and exits unsuccessfully', () => {
  const result = spawnSync(process.execPath, [cliPath, '-'], {
    input: '[1,',
    encoding: 'utf8',
  });

  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /json/i);
});
