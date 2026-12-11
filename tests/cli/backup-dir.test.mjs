import { describe, it, expect, afterAll } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { backupRoot, createBackupDir } from '../../cli/lib/backup-dir.js';

const tmpDirs = [];
const tmp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-backup-dir-js-'));
  tmpDirs.push(dir);
  return dir;
};

afterAll(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

// Same rule as Dev/scripts/lib/backup-dir.sh: one place for every writer, outside the work tree (#346).
describe('cli/lib/backup-dir.js', () => {
  it('honours BEAR_CRAFT_BACKUP_DIR, then XDG_CACHE_HOME, then ~/.cache', () => {
    expect(backupRoot({ BEAR_CRAFT_BACKUP_DIR: '/b' }, '/h')).toBe('/b');
    expect(backupRoot({ XDG_CACHE_HOME: '/x' }, '/h')).toBe('/x/bear-craft/backups');
    expect(backupRoot({}, '/h')).toBe('/h/.cache/bear-craft/backups');
  });

  it('keys the directory by the real project path, like the shell helper', () => {
    const root = tmp();
    const project = tmp();
    const dir = createBackupDir(project, '20261211-101500', { BEAR_CRAFT_BACKUP_DIR: root });
    expect(dir).toBe(path.join(root, fs.realpathSync(project).replaceAll('/', '-'), '20261211-101500'));
    expect(fs.statSync(dir).mode & 0o777).toBe(0o700);
  });

  it('never reuses a directory', () => {
    const env = { BEAR_CRAFT_BACKUP_DIR: tmp() };
    const project = tmp();
    const first = createBackupDir(project, 'same', env);
    const second = createBackupDir(project, 'same', env);
    expect(second).not.toBe(first);
    expect(path.dirname(second)).toBe(path.dirname(first));
  });
});
