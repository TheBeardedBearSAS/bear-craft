import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import config from '../../stryker.config.mjs';

// The instrumented initial test run takes about 5 minutes, which is Stryker's default limit:
// the pull request job then fails with "Initial test run timed out".
describe('Stryker configuration', () => {
  it('gives the initial test run more than the 5 minute default', () => {
    expect(config.dryRunTimeoutMinutes).toBeGreaterThanOrEqual(15);
  });

  // With 2 runners, a run without incremental cache was cancelled at 98 % after 330 minutes.
  it('uses the 4 vCPUs of the GitHub runner', () => {
    expect(config.concurrency).toBeGreaterThanOrEqual(4);
  });
});

// A pull request without incremental cache mutates every file: about 4 hours.
describe('Mutation testing workflow', () => {
  it('lets a run without incremental cache finish', () => {
    const workflow = readFileSync(new URL('../../.github/workflows/mutation.yml', import.meta.url), 'utf8');

    expect(Number(workflow.match(/timeout-minutes: (\d+)/)[1])).toBeGreaterThanOrEqual(330);
  });
});
