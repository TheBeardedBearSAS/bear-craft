/**
 * Migration of copy-based installations (9.x and 10.0 pre-releases) to the plugin installation.
 *
 * Commands, agents, skills, templates, checklists and hooks used to be copied into `.claude/`; they now come
 * from the bear-* plugins. This removes ONLY the files we shipped, keeps every other file, warns about folders
 * that still hold user files and drops folders left empty. Hooks we merged into `.claude/settings.json` are
 * removed too.
 *
 * A name is not enough to recognise our files (a user may have an `accessibility-expert.md` of their own):
 *   - name AND content of a file we ship (language marketplace, `en`, Dev/Project/Infra sources) -> removed;
 *   - our name, other content, copy-based installation -> an older version of ours, or a file the user edited:
 *     nothing tells them apart, so it is moved to the backup folder outside the project;
 *   - our name, other content, any other project -> the user's file, kept.
 * @module cli/lib/migrate-legacy
 */

import fs from 'fs';
import path from 'path';
import * as yaml from 'js-yaml';
import { removeHooks } from '../../Dev/scripts/lib/merge-hooks.mjs';
import { assertSafeLang, assertSafeTarget } from './path-safety.js';
import { createBackupDir } from './backup-dir.js';
import { isCopyInstall } from './copy-install.js';

const KINDS = ['commands', 'agents', 'skills', 'templates', 'checklists', 'hooks'];

const walkFiles = (dir) => {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walkFiles(p) : [p];
  });
};

/** Record that we ship `file` under `key`; retired commands have a name and no file. */
function ship(ours, key, file) {
  if (!ours.has(key)) ours.set(key, []);
  if (file) ours.get(key).push(file);
}

/** Files below any directory named `kind` in a source tree, as `kind/<relative path>`. */
function collectSourceFiles(root, kind, into) {
  if (!fs.existsSync(root)) return;
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'node_modules') continue;
    const p = path.join(root, entry.name);
    if (entry.name === kind) {
      for (const f of walkFiles(p)) ship(into, `${kind}/${path.relative(p, f).split(path.sep).join('/')}`, f);
    } else {
      collectSourceFiles(p, kind, into);
    }
  }
}

/**
 * Build the map of files we ship: `commands/<ns>/<file>` or `<kind>/<relative path>` -> the sources of this
 * name in the package (several languages and roots; none for a retired command).
 * @param {string} cliRoot
 * @param {string} lang
 * @returns {Map<string, string[]>}
 */
export function shippedFiles(cliRoot, lang) {
  const ours = new Map();
  const langs = [...new Set([lang, 'en'])];

  for (const l of langs) {
    const pluginsDir = path.join(cliRoot, 'marketplaces', l, 'plugins');
    if (!fs.existsSync(pluginsDir)) continue;
    for (const plugin of fs.readdirSync(pluginsDir)) {
      const ns = plugin.replace(/^bear-/, '');
      const base = path.join(pluginsDir, plugin);
      for (const f of walkFiles(path.join(base, 'commands'))) ship(ours, `commands/${ns}/${path.basename(f)}`, f);
      for (const kind of ['agents', 'skills', 'templates', 'checklists']) {
        for (const f of walkFiles(path.join(base, kind))) {
          ship(ours, `${kind}/${path.relative(path.join(base, kind), f).split(path.sep).join('/')}`, f);
        }
      }
    }
  }

  // Sources: files the old installers copied and plugins did not need to vendor (unreferenced checklists, …).
  const roots = [];
  for (const l of [...langs, 'base']) {
    roots.push(
      path.join(cliRoot, 'Dev', 'i18n', l),
      path.join(cliRoot, 'Infra', 'i18n', l),
      path.join(cliRoot, 'Project', 'i18n', l)
    );
  }
  for (const kind of ['agents', 'skills', 'templates', 'checklists']) {
    for (const root of roots) collectSourceFiles(root, kind, ours);
  }
  // Project templates were installed under templates/project/.
  for (const l of langs) {
    for (const f of walkFiles(path.join(cliRoot, 'Project', 'i18n', l, 'templates'))) {
      ship(ours, `templates/project/${path.basename(f)}`, f);
    }
  }

  // Hooks: scripts, lib, memory-lifecycle and the examples copied to templates/hooks/.
  const hooksSrc = path.join(cliRoot, 'Dev', 'i18n', 'base', 'Common', 'hooks');
  for (const f of walkFiles(path.join(hooksSrc, 'scripts'))) {
    ship(ours, `hooks/${path.relative(path.join(hooksSrc, 'scripts'), f).split(path.sep).join('/')}`, f);
  }
  for (const f of walkFiles(path.join(hooksSrc, 'templates', 'examples'))) {
    ship(
      ours,
      `templates/hooks/${path
        .relative(path.join(hooksSrc, 'templates', 'examples'), f)
        .split(path.sep)
        .join('/')}`,
      f
    );
  }
  for (const f of walkFiles(path.join(cliRoot, 'Dev', 'scripts', 'memory-lifecycle'))) {
    ship(ours, `hooks/memory-lifecycle/${path.basename(f)}`, f);
  }

  // Retired and scheduled commands: `<ns>/<file>` (also shipped under bear-<ns>/ in pre-releases).
  try {
    const cfg = yaml.load(fs.readFileSync(path.join(cliRoot, 'config', 'removed-commands.yaml'), 'utf8'));
    for (const rel of [...(cfg.removed ?? []), ...Object.keys(cfg.scheduled ?? {})]) ship(ours, `commands/${rel}`);
  } catch {
    // no manifest: only the files found above are ours
  }

  // The marketplace rewrites some commands (paths of plugin files): add the text the scripts copied, by file name.
  const copied = new Map();
  for (const root of roots) collectSourceFiles(root, 'commands', copied);
  for (const [key, sources] of ours) {
    if (key.startsWith('commands/')) sources.push(...(copied.get(`commands/${path.posix.basename(key)}`) ?? []));
  }
  return ours;
}

/** Commands of ours listed under both layouts: `commands/<ns>/<file>` for `<ns>/` and `bear-<ns>/`. */
const keyFor = (kind, rel) => {
  if (kind !== 'commands') return `${kind}/${rel}`;
  const [dir, ...rest] = rel.split('/');
  return `commands/${dir.replace(/^bear-/, '')}/${rest.join('/')}`;
};

/** Handlers of the default/full/memory fragments, removed from settings.json when we merged them. */
function fragmentCommands(cliRoot) {
  const dir = path.join(cliRoot, 'Dev', 'i18n', 'base', 'Common', 'hooks', 'templates');
  const commands = [];
  for (const name of ['hooks.default.json', 'hooks.full.json', 'hooks.memory.json']) {
    try {
      const fragment = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      for (const groups of Object.values(fragment.hooks ?? {})) {
        for (const g of groups) for (const h of g.hooks ?? []) if (h.command) commands.push(h.command);
      }
    } catch {
      // fragment unavailable
    }
  }
  return commands;
}

function removeEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory()) removeEmptyDirs(path.join(dir, d.name));
  }
  if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
}

/** Whether `file` has the content of one of `sources`. A symbolic link is never ours: we only write files. */
function isShippedCopy(file, sources) {
  if (fs.lstatSync(file).isSymbolicLink()) return false;
  const content = fs.readFileSync(file);
  return sources.some((source) => fs.readFileSync(source).equals(content));
}

/** Copy `file` to `<backup>/.claude/<rel>`; false when it could not be saved (the file must then stay). */
function saveCopy(backup, file, rel) {
  try {
    const dest = path.join(backup(), '.claude', rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
    return true;
  } catch {
    return false;
  }
}

const NAMES_SHOWN = 10;
const nameList = (names) =>
  names.length <= NAMES_SHOWN
    ? names.join(', ')
    : `${names.slice(0, NAMES_SHOWN).join(', ')}, and ${names.length - NAMES_SHOWN} more`;

/**
 * Migrate a copy-based installation.
 * @param {{target: string, lang: string, cliRoot: string, copyInstall?: boolean, log?: (m: string) => void,
 *   warn?: (m: string) => void}} opts - `copyInstall`: isCopyInstall() evaluated before the install scripts ran
 * @returns {{removed: number, kept: string[], hooksRemoved: number}}
 */
export function migrateLegacyInstall({ target, lang, cliRoot, copyInstall, log = () => {}, warn = () => {} }) {
  // The project and the language are validated before any read or delete (CWE-22).
  const projectRoot = assertSafeTarget(target);
  const claude = path.join(projectRoot, '.claude');
  const ours = shippedFiles(cliRoot, assertSafeLang(lang));
  const legacy = copyInstall ?? isCopyInstall(projectRoot);
  let removed = 0;
  const keptByDir = new Map();
  const homonyms = []; // our name, the user's content: kept
  const saved = []; // our name, other content, in a copy-based installation: moved to the backup
  let backupDir = null;
  const backup = () =>
    (backupDir ??= createBackupDir(projectRoot, `migration-${new Date().toISOString().replace(/[:.]/g, '-')}`));

  for (const kind of KINDS) {
    const root = path.join(claude, kind);
    for (const file of walkFiles(root)) {
      const rel = path.relative(root, file).split(path.sep).join('/');
      if (kind === 'skills' && rel.startsWith('community/')) continue; // third-party skills stay
      const sources = ours.get(keyFor(kind, rel));
      if (sources) {
        const identical = isShippedCopy(file, sources);
        if (identical || (legacy && saveCopy(backup, file, `${kind}/${rel}`))) {
          fs.rmSync(file);
          removed += 1;
          if (!identical) saved.push(`${kind}/${rel}`);
          continue;
        }
        homonyms.push(`${kind}/${rel}`);
      }
      const parts = rel.split('/');
      const folder = kind === 'commands' ? `${kind}/${parts[0]}` : kind;
      const name = kind === 'commands' ? parts.slice(1).join('/') : rel;
      keptByDir.set(folder, [...(keptByDir.get(folder) ?? []), name]);
    }
    removeEmptyDirs(root);
  }

  const kept = [];
  for (const [folder, names] of keptByDir) {
    kept.push(...names.map((n) => `${folder}/${n}`));
    const moved = folder.startsWith('commands/')
      ? `/bear-${folder.split('/')[1].replace(/^bear-/, '')}:*`
      : `the bear-* plugins (${folder}/)`;
    warn(`.claude/${folder}/ kept for your files (${names.join(', ')}): our files moved to ${moved}`);
  }
  if (homonyms.length > 0) {
    warn(`same name as a Bear Craft file but your own content, kept in .claude/: ${nameList(homonyms)}`);
  }
  if (saved.length > 0) {
    warn(
      `${saved.length} file(s) of the previous installation differ from this version (older version, or edited by you) and were moved to ${path.join(backupDir, '.claude')}: ${nameList(saved)}. Copy yours back if needed`
    );
  }

  // Hooks merged into settings.json by the copy-based installer.
  let hooksRemoved = 0;
  const settingsFile = path.join(claude, 'settings.json');
  if (fs.existsSync(settingsFile)) {
    try {
      let settings = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
      if (settings.hooks) {
        const keptHooks = kept.filter((f) => f.startsWith('hooks/'));
        for (const command of fragmentCommands(cliRoot)) {
          if (keptHooks.some((f) => command.includes(`/.claude/${f}"`))) continue; // calls a script of the user
          const res = removeHooks(settings, command);
          settings = res.settings ?? res;
          hooksRemoved += res.removed ?? 0;
        }
        if (Object.keys(settings.hooks ?? {}).length === 0) delete settings.hooks;
        fs.writeFileSync(settingsFile, `${JSON.stringify(settings, null, 2)}\n`);
      }
    } catch {
      warn('.claude/settings.json could not be parsed: merged hooks were left untouched');
    }
  }

  if (removed > 0 || hooksRemoved > 0) {
    log(
      `migrated to plugins: ${removed} copied file(s) removed${hooksRemoved ? `, ${hooksRemoved} merged hook(s) removed` : ''}`
    );
  }
  return { removed, kept, hooksRemoved };
}
