/**
 * Motifs périmés qui « passent » en silence chez l'utilisateur :
 * - PHPUnit 12+ ignore les annotations docblock (`@test`, `@dataProvider`…) : le test n'est plus exécuté ;
 * - `eslint --plugin x` sans `--rule` n'active aucune règle et sort en 0 ;
 * - les titres OWASP Top 10:2021 contredisent l'édition 2025 de la règle 11.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '../..');
const DIRS = ['Dev/i18n', 'Infra/i18n', 'Project/i18n', '.claude'];

const files = DIRS.map((d) => join(ROOT, d))
  .filter(existsSync)
  .flatMap((dir) =>
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && /\.(md|template)$/.test(e.name))
      .map((e) => join(e.parentPath, e.name))
  );

const offenders = (pattern) =>
  files.flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, i) => (pattern.test(line) ? [`${file.slice(ROOT.length + 1)}:${i + 1}: ${line.trim()}`] : []))
  );

describe('outdated patterns', () => {
  it('scans the shipped content', () => expect(files.length).toBeGreaterThan(500));

  it('uses PHPUnit attributes, not docblock annotations', () =>
    expect(offenders(/^\s*(\/\*\*|\*)\s*@(test|testdox|dataProvider|covers|group|depends)\b/)).toEqual([]));

  it('never enables an ESLint plugin without a rule', () =>
    expect(offenders(/eslint --plugin [\w-]+(?!.*(--rule|\\$))/)).toEqual([]));

  it('does not cite the 2021 edition as current', () =>
    // « ex-A06:2021 » explique un renommage : seule mention admise.
    expect(offenders(/OWASP Top 10 ?[(:]? ?2021|(?<!ex-|former |antes |früher )\bA(0[1-9]|10):2021\b/)).toEqual([]));

  it('uses the OWASP Top 10:2025 categories', () =>
    expect(
      offenders(
        /\bA0?(2(:2021)? ?[:—-] ?Cryptographic|3(:2021)? ?[:—-] ?Injection|6(:2021)? ?[:—-] ?Vulnerable|10(:2021)? ?[:—-] ?(Server-Side|SSRF))/
      )
    ).toEqual([]));
});
