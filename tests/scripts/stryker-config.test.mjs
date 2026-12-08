import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';

// Stryker workers inherit STRYKER_SHARD, so every import states the environment it expects.
const loadConfig = async (shard = '') => {
  vi.stubEnv('STRYKER_SHARD', shard);
  vi.resetModules();
  return (await import('../../stryker.config.mjs')).default;
};

afterEach(() => vi.unstubAllEnvs());

// The instrumented initial test run takes about 5 minutes, which is Stryker's default limit:
// the pull request job then fails with "Initial test run timed out".
describe('Stryker configuration', () => {
  it('gives the initial test run more than the 5 minute default', async () => {
    expect((await loadConfig()).dryRunTimeoutMinutes).toBeGreaterThanOrEqual(15);
  });

  it('keeps the 55 % break threshold on a full run', async () => {
    expect((await loadConfig()).thresholds.break).toBe(55);
  });

  // The threshold applies to the sum of all shards, never to one shard alone.
  it('mutates one part of the files and does not break on a shard', async () => {
    const full = await loadConfig();
    const shard = await loadConfig('1/8');

    expect(shard.thresholds.break).toBeNull();
    expect(shard.mutate.length).toBeGreaterThan(0);
    expect(shard.mutate).not.toEqual(full.mutate);
  });
});

// A single job cannot finish a run without incremental cache: it was cancelled at 98 % after 330 minutes.
describe('Mutation testing workflow', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/mutation.yml', import.meta.url), 'utf8');

  it('runs 8 shards that do not cancel each other', () => {
    expect(workflow).toContain('shard: [1, 2, 3, 4, 5, 6, 7, 8]');
    expect(workflow).toContain('fail-fast: false');
    expect(workflow).toContain('STRYKER_SHARD: ${{ matrix.shard }}/8');
  });

  it('keeps each job well under the former 330 minutes', () => {
    const limits = [...workflow.matchAll(/timeout-minutes: (\d+)/g)].map((m) => Number(m[1]));

    expect(limits.length).toBeGreaterThan(0);
    expect(Math.max(...limits)).toBeLessThanOrEqual(180);
  });

  it('applies the threshold to the 8 reports together', () => {
    expect(workflow).toContain('node scripts/stryker-score.mjs --gate 8');
  });

  it('keeps one incremental cache per shard, shared between main and pull requests', () => {
    expect(workflow).toContain('stryker-incremental-main-shard-${{ matrix.shard }}-');
    expect(workflow).toContain('stryker-incremental-${{ github.base_ref }}-shard-${{ matrix.shard }}-');
  });
});
