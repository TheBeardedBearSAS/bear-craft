import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];
const SOURCES = ['Dev/i18n', 'Infra/i18n', 'Project/i18n', 'docs/guides', 'docs/i18n'];

// Function words that belong to one language only: a word shared by two languages proves nothing.
const MARKERS = {
  en: 'the and of is are this that you your from when must should with which for been not',
  fr: 'les est une dans sur avec pour qui sont être cette vous doit aux chaque lors ces pas',
  es: 'los las una con está del y debe son usar cuando más también sin hay según desde',
  de: 'der die das und ist für eine nicht auf den werden zu sind bei wird oder muss einen durch',
  pt: 'os uma com não são você deve pelo ao dos quando também sem está seu isso das em',
};
const words = (list) => new Set(list.split(' '));
const SETS = Object.fromEntries(Object.entries(MARKERS).map(([lang, list]) => [lang, words(list)]));

const markdown = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true, recursive: true })
        .filter((e) => e.isFile() && /\.md(\.template)?$/.test(e.name))
        .map((e) => join(e.parentPath, e.name))
    : [];

const prose = (text) =>
  text
    .replace(/^( *)(`{3,}|~{3,}).*?^\1\2`*$/gms, '\n\n')
    .replace(/`[^`\n]*`|https?:\/\/\S+|\]\([^)]*\)/g, ' ');

/** Language of a paragraph, or null when there is too little evidence. */
export function detect(paragraph) {
  const tokens = paragraph.toLowerCase().match(/[a-zà-ÿß]+/g) ?? [];
  const scores = Object.entries(SETS)
    .map(([lang, set]) => [lang, tokens.filter((t) => set.has(t)).length])
    .sort((a, b) => b[1] - a[1]);
  const [[best, top], [, second]] = scores;
  return top >= 5 && top >= 2 * second ? best : null;
}

export function foreign(dir, lang = dir) {
  const found = [];
  for (const source of SOURCES)
    for (const file of markdown(join(ROOT, source, dir))) {
      const wrong = prose(readFileSync(file, 'utf8')).split(/\n\s*\n/).filter((p) => ![null, lang].includes(detect(p)));
      if (wrong.length) found.push(`${relative(ROOT, file)}: ${wrong.length} × ${detect(wrong[0])} « ${wrong[0].trim().replace(/\s+/g, ' ').slice(0, 70)} »`);
    }
  return found;
}

describe('shipped documents are written in the language of their directory', () => {
  it.each(LANGS)('%s', (lang) => expect(foreign(lang)).toEqual([]));

  it('base, shared by every language, is in English', () => expect(foreign('base', 'en')).toEqual([]));
});

describe('shipped documents name no client project', () => {
  it('has no trace of the project the Symfony stack was extracted from', () => {
    const dirs = ['Dev', 'Infra', 'Project', '.claude', 'docs'].map((d) => join(ROOT, d));
    const files = dirs.flatMap(markdown).filter((f) => !f.includes('/docs/audit/'));
    const hits = files.filter((f) => /atoll/i.test(readFileSync(f, 'utf8')));
    expect(hits.map((f) => relative(ROOT, f))).toEqual([]);
  });
});
