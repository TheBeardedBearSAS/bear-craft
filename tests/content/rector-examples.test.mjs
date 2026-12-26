import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// The rector.php examples shipped in 11.2.1 crashed on Rector 2.9.7 (removed prepared sets, missing
// constants and rule classes). These checks keep the obsolete API out of every copy of the examples,
// and keep the hint that an empty dry-run means a config or `require.php` problem, not a clean codebase.
const ROOT = path.resolve(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];

const FILES = [
  ...LANGS.map((l) => `Dev/i18n/${l}/Symfony/rules/08-quality-tools.md`),
  ...LANGS.map((l) => `Dev/i18n/${l}/PHP/rules/06-tooling.md`),
  '.claude/references/symfony/quality-tools.md',
  '.claude/references/php/tooling.md',
  'Dev/i18n/base/Laravel/rules/06-tooling.md',
  'Dev/i18n/base/Laravel/rules/08-quality-tools.md',
  '.claude/references/laravel/tooling.md',
  '.claude/references/laravel/quality-tools.md',
];

const OBSOLETE = [
  'LevelSetList',
  'SetList::PHP_',
  'DOCTRINE_ORM_30',
  'strictBooleans',
  'earlyReturn',
  'instanceOf:',
  'naming:',
  'AddOverrideAttribute',
  // rector-laravel: the namespace is RectorLaravel\, and the version sets are deprecated
  // in favour of withComposerBased(laravel: true).
  'Rector\\Laravel\\',
  'LaravelSetList::LARAVEL_1',
];

// Every ```php block that configures Rector, with the lines that follow it.
function rectorBlocks(text) {
  const blocks = [];
  const re = /```php\n([\s\S]*?)\n```\n/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m[1].includes('RectorConfig::configure()')) {
      blocks.push({ code: m[1], after: text.slice(re.lastIndex, re.lastIndex + 600) });
    }
  }
  return blocks;
}

describe.each(FILES)('Rector example — %s', (file) => {
  const blocks = rectorBlocks(fs.readFileSync(path.join(ROOT, file), 'utf8'));

  it('contains a rector.php example', () => {
    expect(blocks.length).toBeGreaterThan(0);
  });

  it('uses no API removed in Rector 2.9', () => {
    for (const { code } of blocks) {
      for (const token of OBSOLETE) expect(code).not.toContain(token);
    }
  });

  it('names the package that provides the Laravel sets', () => {
    const usesLaravel = blocks.some(({ code }) => /RectorLaravel|laravel: true|laravelCodeQuality/.test(code));
    if (usesLaravel) expect(fs.readFileSync(path.join(ROOT, file), 'utf8')).toContain('driftingly/rector-laravel');
  });

  // withPhpSets() pulls in RemoveExtraParametersRector (PHP 7.1 set). It trusts docblocks, so a wrong
  // @var makes it drop a required argument: the code still lints, and fails only at runtime.
  it('skips RemoveExtraParametersRector when it uses withPhpSets()', () => {
    for (const { code } of blocks.filter((b) => b.code.includes('withPhpSets('))) {
      expect(code).toContain('use Rector\\Php71\\Rector\\FuncCall\\RemoveExtraParametersRector;');
      expect(code).toMatch(/->withSkip\(\[[^\]]*RemoveExtraParametersRector::class,[^\]]*\]\)/);
    }
  });

  it('tells the reader what an empty dry-run means', () => {
    for (const { after } of blocks) {
      const firstParagraph = after.replace(/^\n+/, '').split('\n\n')[0];
      expect(firstParagraph).toContain('`require.php`');
    }
  });
});
