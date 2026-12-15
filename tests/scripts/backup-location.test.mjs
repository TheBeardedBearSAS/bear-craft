import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const SCRIPTS = path.resolve(import.meta.dirname, '../../Dev/scripts');
const tmpDirs = [];
const tmp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-backup-loc-'));
  tmpDirs.push(dir);
  return dir;
};

afterAll(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

// `bear-craft update` runs every install script with --force, and --force backs up .claude/ first.
// A copy left in the project was committed by `git add -A`: 210 files (#346).
describe('install scripts: backups stay out of the project (#346)', { timeout: 60000 }, () => {
  function forceInstall(script, args = ['--plugin-mode', '--force']) {
    const project = tmp();
    const backups = tmp();
    fs.mkdirSync(path.join(project, '.claude'));
    fs.writeFileSync(path.join(project, '.claude', 'MINE.md'), 'user file\n');
    fs.writeFileSync(path.join(project, '.claude', 'settings.json'), '{"env":{"A":"1"}}\n');
    const r = spawnSync('bash', [path.join(SCRIPTS, script), '--lang=en', ...args, project], {
      encoding: 'utf8',
      env: { ...process.env, BEAR_CRAFT_BACKUP_DIR: backups },
    });
    return { r, project, backups };
  }

  const inProject = (project) =>
    [...fs.readdirSync(project), ...fs.readdirSync(path.join(project, '.claude'))].filter((n) =>
      /backup|\.bak/.test(n)
    );

  it('a tech script with --force copies .claude/ under the backup root only', () => {
    const { r, project, backups } = forceInstall('install-python-rules.sh');
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(inProject(project)).toEqual([]);
    const [projectDir] = fs.readdirSync(backups);
    const [stamp] = fs.readdirSync(path.join(backups, projectDir));
    expect(fs.readFileSync(path.join(backups, projectDir, stamp, '.claude', 'MINE.md'), 'utf8')).toBe('user file\n');
  });

  it('install-common-rules.sh --backup puts the file copy under the backup root only', () => {
    const { r, project, backups } = forceInstall('install-common-rules.sh', ['--rules-only', '--backup']);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(inProject(project)).toEqual([]);
    expect(fs.readdirSync(backups)).toHaveLength(1);
  });

  // Eight infra installers carried their own copy of create_backup, writing .claude-backup-<name>-<stamp> in the project.
  const INFRA = path.resolve(import.meta.dirname, '../../Infra');
  it.each(['ansible', 'coolify', 'docker', 'frankenphp', 'hcloud', 'kubernetes', 'opentofu', 'pgbouncer'])(
    'install-%s-rules.sh --force backs up outside the project',
    (name) => {
      const project = tmp();
      const backups = tmp();
      fs.mkdirSync(path.join(project, '.claude', 'agents'), { recursive: true });
      const r = spawnSync('bash', [path.join(INFRA, `install-${name}-rules.sh`), '--force', '--lang=en', project], {
        encoding: 'utf8',
        env: { ...process.env, BEAR_CRAFT_BACKUP_DIR: backups },
      });
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(inProject(project)).toEqual([]);
      const [projectDir] = fs.readdirSync(backups);
      expect(fs.readdirSync(path.join(backups, projectDir))).toHaveLength(1);
    }
  );
});
