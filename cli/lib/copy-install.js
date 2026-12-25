/**
 * Detection of a copy-based installation (9.x and 10.0 pre-releases: commands, agents, skills… copied into
 * `.claude/` instead of coming from the bear-* plugins).
 * @module cli/lib/copy-install
 */

import fs from 'fs';
import { inProject, readInstallJson } from './plugin-install.js';

/**
 * Whether the project holds a copy-based installation that was never migrated. Call it BEFORE the install
 * scripts: they write `.claude/references/base/` too.
 * @param {string} target - project directory
 * @returns {boolean}
 */
export function isCopyInstall(target) {
  if (readInstallJson(target)) return false; // plugin installation: already migrated
  const has = (...segments) => fs.existsSync(inProject(target, '.claude', ...segments));
  return has('references', 'base') && (has('commands', 'common') || has('commands', 'bear-common'));
}
