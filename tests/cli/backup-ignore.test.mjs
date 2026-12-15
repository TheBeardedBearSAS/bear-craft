import { describe, it, expect, afterAll } from 'vitest';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { BACKUP_IGNORE_PATTERNS, ensureBackupsIgnored, trackedBackups } from '../../cli/lib/backup-ignore.js';

const tmpDirs = [];
const project = ({ git = true } = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-backup-ignore-'));
  tmpDirs.push(dir);
  if (git) execFileSync('git', ['init', '-q', dir]);
  return dir;
};
const write = (dir, rel, text = 'x\n') => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' });

afterAll(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

// Earlier versions left backups in the project and nothing ignored them: `git add -A` committed
// 210 files (#346). Ignoring does not untrack, so a tracked copy is reported and never auto-removed.
describe('ensureBackupsIgnored', () => {
  it('appends the patterns to .gitignore of a git work tree, once', () => {
    const dir = project();
    write(dir, '.gitignore', 'node_modules/');
    expect(ensureBackupsIgnored(dir)).toBe('added');
    const text = fs.readFileSync(path.join(dir, '.gitignore'), 'utf8');
    for (const pattern of BACKUP_IGNORE_PATTERNS) expect(text.split('\n')).toContain(pattern);
    expect(text.startsWith('node_modules/\n')).toBe(true);
    expect(ensureBackupsIgnored(dir)).toBe('present');
    expect(fs.readFileSync(path.join(dir, '.gitignore'), 'utf8')).toBe(text);
  });

  it('creates .gitignore when there is none', () => {
    const dir = project();
    expect(ensureBackupsIgnored(dir)).toBe('added');
    expect(fs.existsSync(path.join(dir, '.gitignore'))).toBe(true);
  });

  it('really makes git ignore old backup folders and files, without touching other files', () => {
    const dir = project();
    ensureBackupsIgnored(dir);
    write(dir, '.claude-backup-20261208-021104/CLAUDE.md');
    write(dir, '.claude.backup-2026-12-08T01-00-00-000Z/settings.json');
    write(dir, '.claude/settings.json.bak-20261208T011113860Z');
    write(dir, '.claude/rules/x.md.backup.20261208_021104');
    write(dir, '.claude/settings.json');
    write(dir, 'src/data.bak-old'); // not ours
    const status = git(dir, 'status', '--porcelain', '--untracked-files=all');
    expect(status).not.toMatch(/backup|\.bak-.*\.claude|settings\.json\.bak/);
    expect(status).toContain('.claude/settings.json');
    expect(status).toContain('src/data.bak-old');
  });

  it('does nothing outside a git work tree', () => {
    const dir = project({ git: false });
    expect(ensureBackupsIgnored(dir)).toBe('skipped');
    expect(fs.existsSync(path.join(dir, '.gitignore'))).toBe(false);
  });
});

describe('trackedBackups', () => {
  it('lists backups that git tracks, whichever pattern wrote them', () => {
    const dir = project();
    write(dir, '.claude-backup-20260625-055030/CLAUDE.md');
    write(dir, '.claude.backup-2026-12-08T01-00-00-000Z/rules/a.md');
    write(dir, '.claude/settings.json.bak-20261208T011113860Z');
    write(dir, '.claude/rules/x.md.backup.20261208_021104');
    write(dir, '.claude/settings.json');
    write(dir, 'src/data.bak-old');
    git(dir, 'add', '-A', '-f');
    expect(trackedBackups(dir).sort()).toEqual([
      '.claude-backup-20260625-055030/CLAUDE.md',
      '.claude.backup-2026-12-08T01-00-00-000Z/rules/a.md',
      '.claude/rules/x.md.backup.20261208_021104',
      '.claude/settings.json.bak-20261208T011113860Z',
    ]);
  });

  it('is empty when nothing is tracked, or outside git', () => {
    expect(trackedBackups(project())).toEqual([]);
    expect(trackedBackups(project({ git: false }))).toEqual([]);
  });
});
