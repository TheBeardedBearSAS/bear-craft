import { describe, it, expect } from 'vitest';
import config from '../../stryker.config.mjs';

// The instrumented initial test run takes about 5 minutes, which is Stryker's default limit:
// the pull request job then fails with "Initial test run timed out".
describe('Stryker configuration', () => {
  it('gives the initial test run more than the 5 minute default', () => {
    expect(config.dryRunTimeoutMinutes).toBeGreaterThanOrEqual(15);
  });
});
