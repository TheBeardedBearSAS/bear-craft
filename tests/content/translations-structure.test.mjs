import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '../..');
const FENCE = /^( *)(`{3,}|~{3,})([\w+-]*)[^\n]*\n.*?^\1\2`*[ \t]*$/gms;

/** Outline of a document: heading levels and languages of the code blocks, in order. */
function outline(file) {
  const blocks = [];
  const prose = readFileSync(file, 'utf8').replace(FENCE, (_, _indent, _fence, lang) => {
    blocks.push(lang.toLowerCase());
    return '';
  });
  return { headings: (prose.match(/^#{1,6}(?= )/gm) ?? []).map((h) => h.length).join(''), blocks: blocks.join(' ') };
}

const markdown = (dir) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .map((e) => join(e.parentPath, e.name));

describe('a translation has the headings and code blocks of the English version', () => {
  it.each(['fr', 'es', 'de', 'pt'])('%s', (lang) => {
    const different = ['Dev/i18n', 'Infra/i18n', 'Project/i18n'].flatMap((source) => {
      const en = join(ROOT, source, 'en');
      return markdown(en).flatMap((file) => {
        const translated = join(ROOT, source, lang, relative(en, file));
        if (!existsSync(translated)) return [];
        const [a, b] = [outline(file), outline(translated)];
        const gaps = ['headings', 'blocks'].filter((key) => a[key] !== b[key]);
        return gaps.length ? [`${relative(ROOT, translated)}: ${gaps.join(', ')}`] : [];
      });
    });
    expect(different).toEqual([]);
  });
});
