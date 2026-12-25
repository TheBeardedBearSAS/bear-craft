/**
 * The `.bmad/` files Bear Craft owns (scripts, gates, hooks): refreshed by `update`, checked by `doctor`.
 * Project data (sprint-status.yaml, workflow-status.yaml, batch-queue.yaml, metrics/, docs/) is never listed here.
 * @module cli/lib/bmad-framework
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createBackupDir } from './backup-dir.js';

const FRAMEWORK_DIRS = ['lib', 'gates', 'hooks'];
const FRAMEWORK_FILES = ['README.md', 'hooks-config.example.json'];

/** Root of the npm package (cli/lib → package root). */
export const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Paths (relative to `.bmad/`) of the framework files the package ships. */
function shippedFiles(packageRoot) {
  const bmad = path.join(packageRoot, '.bmad');
  const files = FRAMEWORK_FILES.filter((f) => fs.existsSync(path.join(bmad, f)));
  for (const dir of FRAMEWORK_DIRS) {
    const dirPath = path.join(bmad, dir);
    if (!fs.existsSync(dirPath)) continue;
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      if (entry.isFile()) files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

const sameContent = (a, b) => fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b));

/**
 * Shipped `.bmad/lib/*.sh` that are missing from the project or differ from its copy.
 * @param {string} target
 * @param {string} [packageRoot]
 * @returns {string[]} Paths relative to `.bmad/`.
 */
export function staleBmadScripts(target, packageRoot = PACKAGE_ROOT) {
  return shippedFiles(packageRoot).filter(
    (f) =>
      f.startsWith(`lib${path.sep}`) &&
      f.endsWith('.sh') &&
      !sameContent(path.join(packageRoot, '.bmad', f), path.join(target, '.bmad', f))
  );
}

/**
 * Copy the shipped framework files the project lacks; existing files are left alone (`install` is additive).
 * @param {string} target
 * @param {string} [packageRoot]
 * @returns {string[]} Paths (relative to `.bmad/`) created.
 */
export function installBmadFramework(target, packageRoot = PACKAGE_ROOT) {
  const missing = shippedFiles(packageRoot).filter((f) => !fs.existsSync(path.join(target, '.bmad', f)));
  for (const f of missing) {
    const dest = path.join(target, '.bmad', f);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(packageRoot, '.bmad', f), dest);
  }
  return missing;
}

/**
 * Overwrite the project's framework files with the shipped ones, creating those it lacks (even without `.bmad/`).
 * The files it replaces are copied first to the backup folder (outside the project).
 * @param {string} target
 * @param {string} stamp
 * @param {string} [packageRoot]
 * @returns {{ refreshed: string[], backupDir: string|null }}
 */
export function refreshBmadFramework(target, stamp, packageRoot = PACKAGE_ROOT) {
  const bmad = path.join(target, '.bmad');
  const changed = shippedFiles(packageRoot).filter(
    (f) => !sameContent(path.join(packageRoot, '.bmad', f), path.join(bmad, f))
  );
  let backupDir = null;
  for (const f of changed) {
    const dest = path.join(bmad, f);
    if (fs.existsSync(dest)) {
      backupDir ??= path.join(createBackupDir(target, stamp), '.bmad');
      fs.mkdirSync(path.dirname(path.join(backupDir, f)), { recursive: true });
      fs.copyFileSync(dest, path.join(backupDir, f));
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(packageRoot, '.bmad', f), dest);
  }
  return { refreshed: changed, backupDir };
}
