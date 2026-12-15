/**
 * Backups written inside a project by earlier versions (`.claude-backup-*`, `.claude.backup-*`,
 * `settings.json.bak-*`, `*.backup.*` under `.claude/`) were committed by `git add -A`: 210 files (#346).
 * New backups live outside the project (backup-dir.js); this module keeps the old ones out of git and
 * reports the ones git already tracks (ignoring does not untrack, so nothing is removed automatically).
 * @module cli/lib/backup-ignore
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

export const BACKUP_IGNORE_PATTERNS = [
  '.claude-backup-*/',
  '.claude.backup-*/',
  '.claude/*.bak-*',
  '.claude/**/*.backup.*',
];

const HEADER = '# bear-craft: backups of earlier versions stay out of git';

const BACKUP_PATH = [
  /^\.claude[-.]backup-[^/]+\//,
  /^\.claude\/[^/]*\.bak-[^/]*$/,
  /^\.claude\/(?:.*\/)?[^/]*\.backup\.[^/]*$/,
];

/**
 * Append the backup patterns to the project `.gitignore` (git work trees only, idempotent).
 * @param {string} projectDir
 * @returns {'added'|'present'|'skipped'}
 */
export function ensureBackupsIgnored(projectDir) {
  if (!fs.existsSync(path.join(projectDir, '.git'))) return 'skipped';
  const file = path.join(projectDir, '.gitignore');
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const lines = new Set(current.split('\n'));
  const missing = BACKUP_IGNORE_PATTERNS.filter((pattern) => !lines.has(pattern));
  if (missing.length === 0) return 'present';
  const separator = current === '' || current.endsWith('\n') ? '' : '\n';
  fs.writeFileSync(file, `${current}${separator}${HEADER}\n${missing.join('\n')}\n`);
  return 'added';
}

/**
 * Backup files that git tracks in the project (empty outside git).
 * @param {string} projectDir
 * @returns {string[]}
 */
export function trackedBackups(projectDir) {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: projectDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) return [];
  return r.stdout.split('\0').filter((file) => BACKUP_PATH.some((re) => re.test(file)));
}
