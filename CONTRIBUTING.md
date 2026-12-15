# Contributing to Fixturefold

Our community guidelines apply to everyone participating in Fixturefold. [Code of Conduct](https://github.com/debasishbihari/fixturefold/blob/main/CODE_OF_CONDUCT.md)

## Local setup

Install Git and Node.js 20 or later. Fork Fixturefold on GitHub, then clone your fork and create a branch. Replace `YOUR-USERNAME` with your GitHub username. [Fork Fixturefold](https://github.com/debasishbihari/fixturefold/fork)

```sh
git clone https://github.com/YOUR-USERNAME/fixturefold.git
cd fixturefold
git switch -c my-change
```

Fixturefold has no dependencies to install. You can run it directly from the checkout.

## Running tests

Run the full library and CLI test suite from the repository root.

```sh
npm test
```

To run a single test file, use `node --test test/fold-fixtures.test.js` or `node --test test/cli.test.js`. GitHub Actions tests pushes and pull requests on Node.js 20 and 24.

## Submitting a pull request

1. Run `npm test`, commit your changes, and push your branch to your fork with `git push -u origin my-change`.
2. Open a pull request with `debasishbihari/fixturefold` as the base repository and `main` as the base branch. Select your fork and branch as the source. [GitHub’s guide to pull requests from forks](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork)
3. Describe what changed and how you tested it. Link a related issue if there is one.
