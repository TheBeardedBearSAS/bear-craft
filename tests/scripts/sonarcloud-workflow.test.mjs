import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

const workflow = load(readFileSync(new URL('../../.github/workflows/sonarcloud.yml', import.meta.url), 'utf8'));

// Neither fork nor Dependabot pull requests receive SONAR_TOKEN: the scan fails with "Not authorized".
describe('SonarCloud workflow', () => {
  const condition = workflow.jobs.sonarcloud.if;

  it('skips pull requests from forks', () => {
    expect(condition).toContain('github.event.pull_request.head.repo.full_name == github.repository');
  });

  // The author, not the actor: the actor is the person who re-runs the job.
  it('skips pull requests opened by Dependabot', () => {
    expect(condition).toContain("github.event.pull_request.user.login != 'dependabot[bot]'");
  });

  it('still analyses pushes to main', () => {
    expect(condition).toMatch(/^github\.event_name != 'pull_request' \|\|/);
  });
});
