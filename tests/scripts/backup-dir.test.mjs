import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const LIB = path.resolve(import.meta.dirname, '../../Dev/scripts/lib/backup-dir.sh');
const tmpDirs = [];
const tmp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-backup-dir-'));
  tmpDirs.push(dir);
  return dir;
};

afterAll(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

// Backups of a project must never sit inside its work tree: `git add -A` committed 210 files (#346).
function backupDir(project, env, stamp = '20261211-101500') {
  const r = spawnSync('bash', ['-c', `source "${LIB}"; bear_backup_dir "${project}" ${stamp}`], {
    encoding: 'utf8',
    env: { PATH: process.env.PATH, ...env },
  });
  return { ...r, dir: r.stdout.trim() };
}

describe('Dev/scripts/lib/backup-dir.sh', () => {
  it('puts the backup under BEAR_CRAFT_BACKUP_DIR, keyed by the project path', () => {
    const root = tmp();
    const project = tmp();
    const { status, dir } = backupDir(project, { BEAR_CRAFT_BACKUP_DIR: root });
    expect(status).toBe(0);
    expect(dir).toBe(path.join(root, fs.realpathSync(project).replaceAll('/', '-'), '20261211-101500'));
    expect(fs.statSync(dir).isDirectory()).toBe(true);
  });

  it('falls back to XDG_CACHE_HOME, then to ~/.cache', () => {
    const project = tmp();
    const xdg = tmp();
    expect(backupDir(project, { XDG_CACHE_HOME: xdg, HOME: '/nonexistent' }).dir).toContain(
      path.join(xdg, 'bear-craft', 'backups')
    );
    const home = tmp();
    expect(backupDir(project, { HOME: home }).dir).toContain(path.join(home, '.cache', 'bear-craft', 'backups'));
  });

  it('creates the directory readable by its owner only (.claude may hold settings.local.json)', () => {
    const { dir } = backupDir(tmp(), { BEAR_CRAFT_BACKUP_DIR: tmp() });
    expect(fs.statSync(dir).mode & 0o777).toBe(0o700);
  });

  it('never reuses a directory: two backups in the same second do not nest', () => {
    const env = { BEAR_CRAFT_BACKUP_DIR: tmp() };
    const project = tmp();
    const first = backupDir(project, env).dir;
    const second = backupDir(project, env).dir;
    expect(second).not.toBe(first);
    expect(path.dirname(second)).toBe(path.dirname(first));
  });

  it('fails when the project does not exist', () => {
    expect(backupDir('/nonexistent-project', { BEAR_CRAFT_BACKUP_DIR: tmp() }).status).not.toBe(0);
  });
});
