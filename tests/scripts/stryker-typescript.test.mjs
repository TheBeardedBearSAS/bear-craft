import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (file) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));

// @stryker-mutator/core imports `typescript` at runtime without installing it itself.
// TypeScript 7 breaks Stryker, hence the pin on major 6.
describe('Stryker TypeScript dependency', () => {
  it('declares typescript as a direct dev dependency', () => {
    expect(read('package.json').devDependencies.typescript).toMatch(/^\^6\./);
  });

  it('locks typescript 6 so that npm ci installs it', () => {
    expect(read('package-lock.json').packages['node_modules/typescript']?.version).toMatch(/^6\./);
  });
});
