import assert from 'node:assert/strict';
import test from 'node:test';
import { foldFixtures } from '../index.js';

test('keeps every observed object key set, scalar type, and array state', () => {
  const fixtures = [
    { id: 1 },
    { id: 2, events: [{ ok: true }] },
    { events: [{ ok: false }, { ok: false }], id: 3 },
    { id: '4' },
    { id: 5, events: [] },
    { id: null },
  ];
  const result = foldFixtures(fixtures);

  assert.deepEqual(result.indices, [1, 3, 4, 5]);
  assert.equal(result.observationCount, 9);
  result.indices.forEach((index, offset) => {
    assert.strictEqual(result.fixtures[offset], fixtures[index]);
  });
});

test('emits selected fixtures in their original order', () => {
  const first = Object.freeze({ events: Object.freeze([]) });
  const second = { events: [{ id: 1, label: 'a' }] };

  assert.deepEqual(foldFixtures(Object.freeze([first, second])), {
    fixtures: [first, second],
    indices: [0, 1],
    observationCount: 6,
  });
});

test('preserves combinations of object keys even when the paths are already covered', () => {
  const fixtures = [{ a: 1, b: 2 }, { a: 3 }, { b: 4 }, {}];
  assert.deepEqual(foldFixtures(fixtures), {
    fixtures,
    indices: [0, 1, 2, 3],
    observationCount: 6,
  });
});

test('shares observations across array positions and picks the earliest tie', () => {
  const first = [1, true];
  assert.deepEqual(foldFixtures([first, [false, 2, 3], [4]]), {
    fixtures: [first],
    indices: [0],
    observationCount: 3,
  });
});

test('keeps array item paths distinct from literal asterisk keys', () => {
  const fixtures = [[1], { '*': 1 }];
  assert.deepEqual(foldFixtures(fixtures), {
    fixtures,
    indices: [0, 1],
    observationCount: 4,
  });
});

test('returns an empty result for an empty input', () => {
  assert.deepEqual(foldFixtures([]), {
    fixtures: [],
    indices: [],
    observationCount: 0,
  });
});

test('accepts null-prototype objects and shared object references', () => {
  const node = Object.assign(Object.create(null), { flag: true });
  const fixture = { left: node, right: node };
  assert.deepEqual(foldFixtures([fixture]), {
    fixtures: [fixture],
    indices: [0],
    observationCount: 5,
  });
});

test('rejects non-JSON input and cycles', () => {
  const cyclic = {};
  cyclic.self = cyclic;

  assert.throws(() => foldFixtures({}), TypeError);
  for (const value of [undefined, NaN, Infinity, new Date(0), Array(1), cyclic]) {
    assert.throws(() => foldFixtures([value]), TypeError);
  }
  assert.throws(() => foldFixtures(Array(1)), TypeError);
});
