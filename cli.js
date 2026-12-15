#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { foldFixtures } from './index.js';

const usage = `Usage: fixturefold [file|-]
       fixturefold -- <file>

Read a JSON array of fixtures from a file or standard input.
With no file or with -, read from standard input.
Use -- before a filename that starts with a dash.

Options:
  -h, --help  Show this help.
`;

function main(args) {
  if (args.length === 1 && (args[0] === '-h' || args[0] === '--help')) {
    process.stdout.write(usage);
    return;
  }

  const endOfOptions = args[0] === '--';
  const [file = '-', ...extra] = endOfOptions ? args.slice(1) : args;
  if (extra.length > 0 || (!endOfOptions && file !== '-' && file.startsWith('-'))) {
    throw new Error('Expected one input file. Run fixturefold --help for usage.');
  }

  const source = readFileSync(file === '-' ? 0 : file, 'utf8');
  const input = JSON.parse(source.replace(/^\uFEFF/, ''));
  const { fixtures, indices, observationCount } = foldFixtures(input);
  const result = { fixtures, indices, observationCount };
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`fixturefold: ${message}\n`);
  process.exitCode = 1;
}
