import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

/**
 * Garde-fou : les versions infra citées dans le contenu distribué doivent suivre
 * `config/versions.yaml` (source unique).
 *
 * Cause racine : `infra:` n'est confronté à aucun contenu par `verify-versions.mjs`
 * (seule l'égalité tech-registry ↔ stacks l'est). Un patch de sécurité bumpé dans
 * versions.yaml laissait donc des images pinnées et des planchers périmés dans
 * `.claude/`, `Infra/i18n/<5 langues>` et le README (audit fraîcheur 2026-12-20).
 *
 * Les motifs sont structurés (tag d'image, `PINNER >=`, cellule de tableau) pour
 * ne pas confondre un plancher courant avec l'historique légitime des CVE.
 */

const ROOT = path.resolve(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];
const versions = yaml.load(readFileSync(path.join(ROOT, 'config', 'versions.yaml'), 'utf8'));
const V = {
  pgbouncer: versions.infra.pgbouncer,
  frankenphp: versions.infra.frankenphp,
  opentofu: versions.infra.opentofu,
  coolify: versions.stacks.coolify.registry,
  docker: versions.stacks.docker.registry,
};

function walk(dir) {
  const abs = path.join(ROOT, dir);
  if (!statSync(abs).isDirectory()) return [dir];
  return readdirSync(abs, { withFileTypes: true }).flatMap((entry) => {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(rel);
    return entry.name.endsWith('.md') ? [rel] : [];
  });
}

/** Valeurs capturées (groupe 1) de `regex` dans chaque fichier de `roots`. */
function capture(roots, regex) {
  const hits = [];
  for (const file of roots.flatMap(walk)) {
    const text = readFileSync(path.join(ROOT, file), 'utf8');
    for (const m of text.matchAll(regex)) hits.push({ file, value: m[1] });
  }
  return hits;
}

const CONTENT_ROOTS = ['.claude', 'Infra/i18n', 'Dev/i18n'];
const INFRA_BY_LANG = (lang) => [`Infra/i18n/${lang}`];

const PINS = [
  ['image PgBouncer', /edoburu\/pgbouncer:v(\d+\.\d+\.\d+)-p\d+/g, V.pgbouncer],
  ['image FrankenPHP', /dunglas\/frankenphp:(\d+\.\d+\.\d+)-php/g, V.frankenphp],
  ['TOFU_VERSION OpenTofu', /TOFU_VERSION: "(\d+\.\d+\.\d+)"/g, V.opentofu],
  ['image OpenTofu', /opentofu\/opentofu:(\d+\.\d+\.\d+)-minimal/g, V.opentofu],
];

describe('pins d’images et variables suivent config/versions.yaml', () => {
  for (const [label, regex, expected] of PINS) {
    it.each(LANGS)(`${label} — Infra/i18n/%s`, (lang) => {
      const hits = capture(INFRA_BY_LANG(lang), regex);
      expect(hits.length, `aucun ${label} trouvé pour ${lang}`).toBeGreaterThan(0);
      for (const hit of hits) expect(hit.value, `${hit.file}`).toBe(expected);
    });

    it(`${label} — .claude`, () => {
      for (const hit of capture(['.claude'], regex)) expect(hit.value, hit.file).toBe(expected);
    });
  }
});

describe('planchers « PINNER >= » = version courante PgBouncer, FrankenPHP ou Docker', () => {
  it('devops-engineer.md', () => {
    const hits = capture(['.claude/agents/devops-engineer.md'], /PINNER >= (\d+\.\d+\.\d+)/g);
    expect(hits.length).toBeGreaterThanOrEqual(4);
    for (const hit of hits) expect([V.pgbouncer, V.frankenphp, V.docker], hit.file).toContain(hit.value);
  });
});

describe('planchers « Security floor » : le dernier cité est la version courante', () => {
  const lastFloor = (file) => {
    const label =
      'Security floor|Plancher de sécurité|Piso de seguridad|Mínimo de seguridad|' +
      'Sicherheits-Untergrenze|Sicherheits-Mindestversion|Piso de segurança|Mínimo de segurança';
    const hits = capture([file], new RegExp(`(?:${label}) (\\d+\\.\\d+\\.\\d+)`, 'g'));
    return hits.at(-1)?.value;
  };

  it.each(LANGS)('PgBouncer — %s', (lang) => {
    expect(lastFloor(`Infra/i18n/${lang}/PgBouncer/agents/pgbouncer-architect.md`)).toBe(V.pgbouncer);
  });

  it.each(LANGS)('FrankenPHP — %s', (lang) => {
    expect(lastFloor(`Infra/i18n/${lang}/FrankenPHP/agents/frankenphp-architect.md`)).toBe(V.frankenphp);
  });
});

describe('tableaux et titres de devops-engineer.md', () => {
  const file = ['.claude/agents/devops-engineer.md'];
  const cases = [
    ['tableau FrankenPHP', /\| FrankenPHP \|[^|]+\| (\d+\.\d+\.\d+)/g, V.frankenphp],
    ['tableau PgBouncer', /\| PgBouncer \|[^|]+\| (\d+\.\d+\.\d+)/g, V.pgbouncer],
    ['tableau OpenTofu', /\| OpenTofu \|[^|]+\| (\d+\.\d+\.\d+)/g, V.opentofu],
    ['tableau Coolify', /\| Coolify \|[^|]+\| v(\d+\.\d+\.\d+)/g, V.coolify],
    ['titre Patterns FrankenPHP', /Patterns clés FrankenPHP (\d+\.\d+\.\d+)/g, V.frankenphp],
    ['titre Patterns PgBouncer', /Patterns clés PgBouncer (\d+\.\d+\.\d+)/g, V.pgbouncer],
    ['titre Patterns OpenTofu', /Patterns clés OpenTofu 1\.13\.x \((\d+\.\d+\.\d+)\)/g, V.opentofu],
    ['titre Nouveautés Coolify', /Nouveautés v4\.1\.x → v(\d+\.\d+\.\d+)/g, V.coolify],
  ];

  it.each(cases)('%s', (_label, regex, expected) => {
    const hits = capture(file, regex);
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) expect(hit.value).toBe(expected);
  });
});

describe('tables de références et README', () => {
  it('references symfony et laravel : FrankenPHP et PgBouncer', () => {
    const files = ['.claude/references/symfony/docker.md', '.claude/references/laravel/tooling.md'];
    for (const [name, expected] of [
      ['FrankenPHP', V.frankenphp],
      ['PgBouncer', V.pgbouncer],
    ]) {
      const hits = capture(files, new RegExp(`\\| ${name} \\| (\\d+\\.\\d+\\.\\d+) \\|`, 'g'));
      expect(hits.length, name).toBe(2);
      for (const hit of hits) expect(hit.value, hit.file).toBe(expected);
    }
  });

  it.each([
    ['Coolify', /\| \*\*Coolify\*\* \| v(\d+\.\d+\.\d+)/g, V.coolify],
    ['OpenTofu', /\| \*\*OpenTofu\*\* \| (\d+\.\d+\.\d+)/g, V.opentofu],
    ['PgBouncer', /\| \*\*PgBouncer\*\* \| (\d+\.\d+\.\d+)/g, V.pgbouncer],
    ['FrankenPHP', /\| \*\*FrankenPHP\*\* \| (\d+\.\d+\.\d+)/g, V.frankenphp],
  ])('README — %s', (_name, regex, expected) => {
    const hits = capture(['README.md'], regex);
    expect(hits).toHaveLength(1);
    expect(hits[0].value).toBe(expected);
  });

  it.each(LANGS)('Coolify : version recommandée — %s', (lang) => {
    const hits = capture([`Infra/i18n/${lang}/Coolify/agents/coolify-deployment.md`], /\((4\.\d+\.\d+)\+/g);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].value).toBe(V.coolify);
  });
});

describe('sanity — CONTENT_ROOTS existent', () => {
  it.each(CONTENT_ROOTS)('%s', (root) => {
    expect(walk(root).length).toBeGreaterThan(0);
  });
});
