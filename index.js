const arrayItem = Symbol('array item');

function createPath() {
  return { children: new Map(), shapes: new Map() };
}

function childPath(path, key) {
  if (!path.children.has(key)) path.children.set(key, createPath());
  return path.children.get(key);
}

function invalidFixture(index, reason) {
  return new TypeError(`Fixture at index ${index} ${reason}`);
}

function collectObservations(fixture, root, index) {
  const observations = new Set();
  const ancestors = new WeakSet();
  const stack = [{ value: fixture, path: root }];

  while (stack.length > 0) {
    const { value, path } = stack.pop();

    // A frame without a path closes the current branch of the traversal.
    if (path === undefined) {
      ancestors.delete(value);
      continue;
    }

    const type = typeof value;
    let shape;
    if (value === null) {
      shape = 'null';
    } else if (type === 'object') {
      if (ancestors.has(value)) throw invalidFixture(index, 'contains a cycle');
      ancestors.add(value);
      stack.push({ value });

      if (Array.isArray(value)) {
        shape = value.length === 0 ? 'empty array' : 'nonempty array';
        if (value.length > 0) {
          const items = childPath(path, arrayItem);
          for (let item = value.length - 1; item >= 0; item--) {
            if (!Object.hasOwn(value, item)) {
              throw invalidFixture(index, 'contains a sparse array');
            }
            stack.push({ value: value[item], path: items });
          }
        }
      } else {
        const prototype = Object.getPrototypeOf(value);
        if (prototype !== null && prototype !== Object.prototype) {
          throw invalidFixture(index, 'contains a non-plain object');
        }
        const keys = Object.keys(value).sort();
        shape = JSON.stringify(keys);
        for (const key of keys) {
          stack.push({ value: value[key], path: childPath(path, key) });
        }
      }
    } else if (type === 'string' || type === 'boolean' || Number.isFinite(value)) {
      shape = type;
    } else {
      throw invalidFixture(index, 'contains a non-JSON value');
    }

    if (!path.shapes.has(shape)) {
      path.shapes.set(shape, { covered: false, indices: [] });
    }
    observations.add(path.shapes.get(shape));
  }

  return observations;
}

export function foldFixtures(fixtures) {
  if (!Array.isArray(fixtures)) throw new TypeError('Expected an array of JSON fixtures');

  const root = createPath();
  const fixturesByIndex = [];
  const observationsByFixture = [];
  let observationCount = 0;

  for (let index = 0; index < fixtures.length; index++) {
    if (!Object.hasOwn(fixtures, index)) throw invalidFixture(index, 'is missing');
    const fixture = fixtures[index];
    const observations = collectObservations(fixture, root, index);

    for (const observation of observations) {
      if (observation.indices.length === 0) observationCount++;
      observation.indices.push(index);
    }

    fixturesByIndex.push(fixture);
    observationsByFixture.push(observations);
  }

  const scores = observationsByFixture.map(observations => observations.size);
  const indices = [];
  let uncovered = observationCount;

  while (uncovered > 0) {
    let best = 0;
    for (let index = 1; index < scores.length; index++) {
      if (scores[index] > scores[best]) best = index;
    }
    indices.push(best);

    // Each newly covered observation reduces the score of every fixture with it.
    for (const observation of observationsByFixture[best]) {
      if (observation.covered) continue;
      observation.covered = true;
      uncovered--;
      for (const index of observation.indices) scores[index]--;
    }
  }

  indices.sort((a, b) => a - b);
  return {
    fixtures: indices.map(index => fixturesByIndex[index]),
    indices,
    observationCount,
  };
}
