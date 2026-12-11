/**
 * Backups live outside the project work tree: a copy of `.claude/` left in the project gets
 * committed by `git add -A` (#346). Same rule as Dev/scripts/lib/backup-dir.sh.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';

/**
 * `BEAR_CRAFT_BACKUP_DIR`, else `$XDG_CACHE_HOME/bear-craft/backups`, else `~/.cache/bear-craft/backups`.
 * @param {NodeJS.ProcessEnv} [env]
 * @param {string} [home]
 */
export function backupRoot(env = process.env, home = os.homedir()) {
  if (env.BEAR_CRAFT_BACKUP_DIR) return env.BEAR_CRAFT_BACKUP_DIR;
  return path.join(env.XDG_CACHE_HOME || path.join(home, '.cache'), 'bear-craft', 'backups');
}

/**
 * Create (mode 0700, since `.claude/` can hold `settings.local.json`) and return a new backup directory
 * `<root>/<project path, "/" -> "-">/<stamp>`; a numeric suffix keeps two backups of the same second apart.
 * @param {string} projectDir
 * @param {string} stamp
 * @param {NodeJS.ProcessEnv} [env]
 */
export function createBackupDir(projectDir, stamp, env = process.env) {
  const base = path.join(backupRoot(env), fs.realpathSync(projectDir).replaceAll('/', '-'));
  fs.mkdirSync(base, { recursive: true, mode: 0o700 });
  for (let n = 1; ; n++) {
    const dir = path.join(base, n === 1 ? stamp : `${stamp}-${n}`);
    try {
      fs.mkdirSync(dir, { mode: 0o700 });
      return dir;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
}
