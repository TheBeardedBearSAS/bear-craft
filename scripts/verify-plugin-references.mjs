#!/usr/bin/env node
/**
 * verify-plugin-references.mjs — a Claude Code plugin is copied alone into the user's plugin cache:
 * nothing outside its own directory exists there. This check fails when a generated plugin
 * (marketplaces/<lang>/plugins/bear-<name>/) cites a file that is not inside itself.
 *
 * Three kinds of citations are checked in every text file of a plugin:
 *   - `${CLAUDE_PLUGIN_ROOT}/<path>`            → the file must exist in the plugin;
 *   - `../(…/)<dir>/<path>` (relative, `<dir>` one of rules, references, templates, checklists,
 *     skills, agents, commands, hooks) → resolved from the citing file, must stay inside the
 *     plugin and exist;
 *   - `.claude/<dir>/<file>` (a path of the copy-based installation) left as is by the generator
 *     because no installer ships that file: it points into the user's own project, not into the
 *     plugin. Reported as a warning (these are often legitimate project-side files such as
 *     `.claude/rules/00-project-context.md`); `--strict` makes them fail too.
 *
 * The fix for a failure is in scripts/generate-plugins.mjs (never by hand in marketplaces/).
 *
 * Usage:
 *   node scripts/verify-plugin-references.mjs [--root marketplaces] [--strict]
 *   exit 1 on a missing or outside-plugin citation (and on project-path ones with --strict)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEXT_FILE = /\.(md|json|ya?ml|txt|template|sh)$/;
const DIRS = 'rules|references|templates|checklists|skills|agents|commands|hooks';
const PATH_CHARS = String.raw`[A-Za-z0-9_./-]*[A-Za-z0-9_]`;

const PLUGIN_ROOT_RE = new RegExp(String.raw`\$\{CLAUDE_PLUGIN_ROOT\}\/(${PATH_CHARS})`, 'g');
// A relative citation names a file (extension required): `../../domain/entities/` or `../review-auth` are code samples.
const RELATIVE_RE = new RegExp(String.raw`(?<![\w.$}/-])((?:\.\.\/)+(?:${DIRS})\/${PATH_CHARS}\.[A-Za-z0-9]+)`, 'g');
const PROJECT_RE = new RegExp(String.raw`(?<![\w~$}/-])\.claude\/((?:${DIRS})\/${PATH_CHARS}\.[A-Za-z0-9]+)`, 'g');
/** Created in the user's project by the framework, not part of any plugin. */
const PROJECT_ARTIFACT = /(^|\/)project-context\.md$/;

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });

const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();
const inside = (dir, p) => p === dir || p.startsWith(dir + path.sep);

/** Violations of one plugin directory: [{ file, ref, cause }]. */
export function scanPlugin(dir) {
  const pluginDir = path.resolve(dir);
  const violations = [];
  for (const abs of walk(pluginDir).filter((f) => TEXT_FILE.test(f))) {
    const file = path.relative(pluginDir, abs).split(path.sep).join('/');
    const text = fs.readFileSync(abs, 'utf8');
    for (const m of text.matchAll(PLUGIN_ROOT_RE)) {
      if (!isFile(path.join(pluginDir, m[1]))) violations.push({ file, ref: m[0], cause: 'missing' });
    }
    for (const m of text.matchAll(RELATIVE_RE)) {
      const target = path.resolve(path.dirname(abs), m[1]);
      if (!inside(pluginDir, target)) violations.push({ file, ref: m[1], cause: 'outside-plugin' });
      else if (!isFile(target)) violations.push({ file, ref: m[1], cause: 'missing' });
    }
    for (const m of text.matchAll(PROJECT_RE)) {
      if (!PROJECT_ARTIFACT.test(m[1])) violations.push({ file, ref: `.claude/${m[1]}`, cause: 'project-path' });
    }
  }
  return violations;
}

/** Every plugin directory under `<root>/<lang>/plugins/*`. */
export function pluginDirs(root) {
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((l) => l.isDirectory() && fs.existsSync(path.join(root, l.name, 'plugins')))
    .flatMap((l) =>
      fs
        .readdirSync(path.join(root, l.name, 'plugins'), { withFileTypes: true })
        .filter((p) => p.isDirectory())
        .map((p) => path.join(root, l.name, 'plugins', p.name))
    )
    .sort();
}

function main() {
  const args = process.argv.slice(2);
  const rootArg = args.includes('--root') ? args[args.indexOf('--root') + 1] : 'marketplaces';
  const root = path.resolve(ROOT, rootArg);
  const dirs = pluginDirs(root);
  if (dirs.length === 0) {
    console.error(`Aucun plugin trouvé sous ${path.relative(ROOT, root)}/<lang>/plugins/.`);
    process.exit(1);
  }
  const strict = args.includes('--strict');
  const verbose = args.includes('--verbose');
  const gapsFile = path.join(ROOT, 'config', 'plugin-reference-gaps.json');
  const gaps = fs.existsSync(gapsFile) ? JSON.parse(fs.readFileSync(gapsFile, 'utf8')).gaps : [];
  const gapKey = (plugin, file, ref) => `${plugin}\t${file}\t${ref}`;
  const known = new Set(gaps.map((g) => gapKey(g.plugin, g.file, g.ref)));
  const seenGaps = new Set();
  let errors = 0;
  let tolerated = 0;
  let projectPaths = 0;
  for (const dir of dirs) {
    const plugin = path.basename(dir);
    const label = path.relative(root, dir);
    for (const v of scanPlugin(dir)) {
      const key = gapKey(plugin, v.file, v.ref);
      let level = 'ERROR';
      if (v.cause === 'project-path' && !strict) {
        level = 'warn';
        projectPaths += 1;
      } else if (known.has(key)) {
        level = 'known';
        seenGaps.add(key);
        tolerated += 1;
      } else errors += 1;
      if (level === 'ERROR' || verbose) console.error(`${level} ${label}/${v.file}: ${v.cause}: ${v.ref}`);
    }
  }
  // A listed gap that no longer occurs must be removed from the list: it only ever shrinks.
  for (const g of gaps) {
    if (!seenGaps.has(gapKey(g.plugin, g.file, g.ref))) {
      errors += 1;
      console.error(
        `ERROR config/plugin-reference-gaps.json: entrée obsolète à retirer : ${g.plugin}/${g.file} → ${g.ref}`
      );
    }
  }
  if (errors > 0) {
    console.error(
      `\n${errors} problème(s) — corriger scripts/generate-plugins.mjs puis \`npm run plugins:generate\` (jamais à la main dans marketplaces/).`
    );
    process.exit(1);
  }
  console.log(
    `Plugins autonomes : ${dirs.length} plugins vérifiés, aucune citation hors plugin ou manquante inconnue` +
      ` (${tolerated} lacune(s) connue(s) dans config/plugin-reference-gaps.json, ${projectPaths} citation(s) .claude/ du projet utilisateur ; --verbose pour les lister).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
