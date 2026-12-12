import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const SCRIPT = path.resolve(import.meta.dirname, '../../Dev/scripts/install-common-rules.sh');
const tmpDirs = [];
afterAll(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

// #352: `bear-craft update` runs the installers with --force; a PR template the team had customised
// was overwritten without a word. Files under .github/ belong to the project.
describe('install-common-rules.sh keeps the project-owned .github templates (#352)', { timeout: 60000 }, () => {
  function install(project, ...args) {
    return spawnSync('bash', [SCRIPT, '--templates-only', '--lang=en', ...args, project], {
      encoding: 'utf8',
      env: { ...process.env, BEAR_CRAFT_BACKUP_DIR: path.join(project, '..', 'bak') },
    });
  }
  function project() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-tpl-'));
    tmpDirs.push(dir);
    return dir;
  }

  it('leaves a customised PULL_REQUEST_TEMPLATE.md as is under --force and says so', () => {
    const dir = project();
    expect(install(dir).status).toBe(0);
    const file = path.join(dir, '.github', 'PULL_REQUEST_TEMPLATE.md');
    const custom = `${fs.readFileSync(file, 'utf8')}\n### Story merge\n- [ ] checked\n`;
    fs.writeFileSync(file, custom);

    const r = install(dir, '--force', '--plugin-mode');

    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(fs.readFileSync(file, 'utf8')).toBe(custom);
    expect(r.stdout).toMatch(/\[KEEP\].*\.github\/PULL_REQUEST_TEMPLATE\.md/);
  });

  it('still installs the templates when they are missing', () => {
    const dir = project();
    const r = install(dir, '--force', '--plugin-mode');
    expect(r.status).toBe(0);
    expect(fs.existsSync(path.join(dir, '.github', 'PULL_REQUEST_TEMPLATE.md'))).toBe(true);
  });
});
