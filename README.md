# Fixturefold

[![npm version](https://img.shields.io/npm/v/fixturefold)](https://www.npmjs.com/package/fixturefold)
[![GitHub Actions test status](https://github.com/debasishbihari/fixturefold/actions/workflows/test.yml/badge.svg?branch=main&event=push)](https://github.com/debasishbihari/fixturefold/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/github/license/debasishbihari/fixturefold)](https://github.com/debasishbihari/fixturefold/blob/main/LICENSE)

Fixturefold trims a collection of JSON test fixtures while keeping a whole example of every shape it sees. Use it to keep a smaller set of representative API responses, event payloads, or snapshots.

[Changelog](https://github.com/debasishbihari/fixturefold/blob/main/CHANGELOG.md) · [Contributing](https://github.com/debasishbihari/fixturefold/blob/main/CONTRIBUTING.md) · [Code of Conduct](https://github.com/debasishbihari/fixturefold/blob/main/CODE_OF_CONDUCT.md) · [Security](https://github.com/debasishbihari/fixturefold/blob/main/SECURITY.md)

## Install

Fixturefold requires Node.js 20 or later. It ships as an ES module with TypeScript declarations and has zero runtime dependencies.

```sh
npm install fixturefold
```

To install from a checkout, run `npm pack` and pass the resulting tarball to `npm install` in your project.

## Library

```js
import { foldFixtures } from 'fixturefold';

const result = foldFixtures([
  { id: 10, tags: [] },
  { id: 20, tags: ['alpha'] },
  { id: 30, tags: ['beta'] },
]);

console.log(JSON.stringify(result, null, 2));
```

```json
{
  "fixtures": [{ "id": 10, "tags": [] }, { "id": 20, "tags": ["alpha"] }],
  "indices": [0, 1],
  "observationCount": 5
}
```

`fixtures` contains the original values or object references in input order. `indices` contains their zero-based positions, and `observationCount` counts the distinct observations covered by the selection.

`foldFixtures` expects an array of JSON values. It throws a `TypeError` for inputs such as sparse arrays, circular references, non-finite numbers, `undefined`, or non-plain objects such as `Date`.

## CLI

The CLI reads one JSON array from a file or standard input and prints the same result as the library in JSON. Omit the filename or pass `-` to read standard input.

```sh
npx fixturefold fixtures.json > reduced.json
cat fixtures.json | npx fixturefold > reduced.json
```

## How coverage works

Fixturefold records observations independently at each structural path, starting at the root of every fixture.

- Scalars record whether they are strings, numbers, booleans, or null. Values such as `"alpha"` and `"beta"` give the same observation at the same path.
- Objects record each distinct set of own enumerable keys seen at that path. An empty object is its own shape.
- Arrays record whether they are empty or nonempty. Their elements share a structural path regardless of index, and that path is distinct from an object property literally named `*`.

At each step, Fixturefold picks the fixture that adds the most uncovered observations, breaking ties in favor of the earlier fixture. It returns the selected fixtures in their original order. This greedy strategy can retain more fixtures than a globally minimal solution, including the full input.

## Publishing releases

1. Set the new version in `package.json`, run `npm test`, then commit the changes on a release branch and push it.
2. Open a pull request into `main`. Verify that the Node.js 20 and 24 checks pass, then merge the pull request.
3. Publish a GitHub release from the merged commit. Use a tag that matches the package version with a `v` prefix, such as `v0.1.3` for version `0.1.3`. [Create a release](https://github.com/debasishbihari/fixturefold/releases/new)
4. Check the publish workflow. Once it succeeds, confirm the new version on npm. [Publish workflow](https://github.com/debasishbihari/fixturefold/actions/workflows/publish.yml) · [npm package](https://www.npmjs.com/package/fixturefold)

The release workflow reruns the tests and publishes through npm trusted publishing. Stable releases use the `latest` tag, and prereleases use `next`. npm may take a few minutes to list the version.
