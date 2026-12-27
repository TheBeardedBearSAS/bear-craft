import { beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '../..');
// Same limit as the gate of npm-publish.yml, which only runs after the merge.
const MAX_BYTES = 50 * 1000 * 1000;

describe('npm package content', () => {
  let files;

  beforeAll(() => {
    const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    files = Object.values(JSON.parse(out))[0].files;
  }, 60_000);

  it('ships neither the sources of the Kanban client nor the bats tests', () => {
    const useless = files.map((f) => f.path).filter((p) => /^cli\/kanban\/client\/(?!dist\/)|\.bats$/.test(p));
    expect(useless).toEqual([]);
  });

  it('stays under the size limit of the publication', () => {
    // dist/ is a local build, absent when the gate runs
    const size = files.filter((f) => !f.path.includes('/client/dist/')).reduce((sum, f) => sum + f.size, 0);
    expect(size).toBeLessThan(MAX_BYTES);
  });
});
