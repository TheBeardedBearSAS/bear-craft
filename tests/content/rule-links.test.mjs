/**
 * Un stack installé n'a pas de dossier `rules/` : ses règles sont copiées dans
 * `.claude/references/<namespace>/` (TECH_RULE_MAPPINGS). Un lien `rules/NN-*.md` n'est donc
 * valide que s'il vise une règle Common, et un lien `references/<namespace>/x.md` que si
 * l'installateur dépose bien `x.md`.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

const ROOT = join(import.meta.dirname, '../..');
const LAYERS = ['base', 'en', 'fr', 'es', 'de', 'pt'];
// Documentation à la racine du dossier source, jamais copiée dans un projet.
const NOT_INSTALLED = new Set(['README.md', 'SUMMARY.md', 'FILES.md', 'STRUCTURE.md', 'INSTALLATION.md']);

const list = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => join(e.parentPath, e.name))
    : [];

const commonRules = new Set(
  LAYERS.flatMap((l) => list(join(ROOT, 'Dev/i18n', l, 'Common/rules'))).map((f) => basename(f))
);

const scripts = join(ROOT, 'Dev/scripts');
const stacks = readdirSync(scripts)
  .filter((f) => /^install-.*-rules\.sh$/.test(f))
  .map((f) => readFileSync(join(scripts, f), 'utf8'))
  .filter((text) => text.includes('TECH_RULE_MAPPINGS'))
  .map((text) => ({
    name: text.match(/^TECH_NAME="(\w+)"/m)[1],
    namespace: text.match(/^TECH_NAMESPACE="(\w+)"/m)[1],
    installed: new Set([
      'project-context.md',
      ...[...text.matchAll(/^\s+"\d\d-[\w.-]+?\.md:([\w.-]+)"/gm)].map((m) => m[1]),
      ...[...(text.match(/^TECH_2026_REFS=\(([^)]*)\)/m)?.[1] ?? '').matchAll(/"([\w.-]+)"/g)].map((m) => m[1]),
    ]),
  }));

describe('rule links resolve in an installed project', () => {
  it('finds the stacks', () => expect(stacks.length).toBeGreaterThan(15));

  it.each(stacks)('$name', ({ name, namespace, installed }) => {
    const broken = [];
    const reference = new RegExp(`references/${namespace}/([\\w-]+\\.md)`, 'g');
    for (const layer of LAYERS) {
      const source = join(ROOT, 'Dev/i18n', layer, name);
      for (const file of list(source)) {
        if (dirname(file) === source && NOT_INSTALLED.has(basename(file))) continue;
        const text = readFileSync(file, 'utf8');
        const where = file.slice(ROOT.length + 1);
        for (const [link, rule] of text.matchAll(/(?<![\w}-]\/)rules\/((?!XX-)[\w-]+\.md)/g))
          if (!commonRules.has(rule)) broken.push(`${where}: ${link}`);
        for (const [link, target] of text.matchAll(reference))
          if (!installed.has(target)) broken.push(`${where}: ${link}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('.claude mirror', () => {
    const claude = join(ROOT, '.claude');
    // init crée 00-project-context.md ; la référence svelte (communautaire) embarque son propre dossier rules/.
    const ignored = /commands\/bear-common\/init\.md$|references\/svelte\//;
    const broken = list(claude)
      .filter((file) => file.endsWith('.md') && !ignored.test(file))
      .flatMap((file) =>
        [...readFileSync(file, 'utf8').matchAll(/(?<![\w}-]\/)rules\/(\d\d-[\w-]+\.md)|\.\.\/references\/[\w/-]+\.md/g)]
          .filter(([link, rule]) => !existsSync(rule ? join(claude, 'rules', rule) : join(claude, link.slice(3))))
          .map(([link]) => `${file.slice(ROOT.length + 1)}: ${link}`)
      );
    expect(broken).toEqual([]);
  });
});
