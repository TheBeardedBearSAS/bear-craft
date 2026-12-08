import { describe, it, expect } from 'vitest';
import { expandMutate, shardFiles, shardMutate } from '../../scripts/stryker-shard.mjs';

const PATTERNS = ['cli/**/*.js', '!cli/kanban/client/**', '!cli/lib/kanban.js', 'scripts/stryker-score.mjs'];

describe('expandMutate', () => {
  it('applies includes and excludes', () => {
    const files = expandMutate(PATTERNS);

    expect(files).toContain('cli/index.js');
    expect(files).toContain('scripts/stryker-score.mjs');
    expect(files).not.toContain('cli/lib/kanban.js');
    expect(files.some((f) => f.startsWith('cli/kanban/client/'))).toBe(false);
  });
});

describe('shardMutate', () => {
  it('covers every file exactly once across the shards', () => {
    const shards = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => shardMutate(PATTERNS, `${i}/8`));

    expect([...shards].sort()).toEqual(expandMutate(PATTERNS));
  });

  it.each(['0/8', '9/8', '1', 'a/b'])('rejects the shard %s', (spec) => {
    expect(() => shardMutate(PATTERNS, spec)).toThrow(/STRYKER_SHARD/);
  });
});

describe('shardFiles', () => {
  it('balances the weighted files', () => {
    const shards = shardFiles(['a', 'b', 'c', 'd'], 2, { a: 10, b: 9, c: 2, d: 1 });

    expect(shards).toEqual([
      ['a', 'd'],
      ['b', 'c'],
    ]);
  });

  // The incremental cache is per shard: adding a file must not move the others.
  it('does not move existing files when a file is added', () => {
    const weights = { a: 10, b: 9 };
    const before = shardFiles(['a', 'b', 'x', 'y'], 3, weights);
    const after = shardFiles(['a', 'b', 'new', 'x', 'y'], 3, weights);

    expect(after.map((files) => files.filter((f) => f !== 'new'))).toEqual(before);
  });
});
