import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// Real-project migrations showed four gaps in /bear-project:migrate: an empty skeleton blocked or was
// overwritten (routing/gates lost), legacy "Done" was trusted without proof, duplicate IDs were merged
// silently, and finished sprints were never archived. These tokens pin the rules in every language.
const ROOT = path.resolve(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const layers = LANGS.flatMap((lang) => [
  { name: `Project/i18n/${lang}`, file: `Project/i18n/${lang}/commands/migrate.md` },
  { name: `marketplaces/${lang}`, file: `marketplaces/${lang}/plugins/bear-project/commands/migrate.md` },
]);

const RULES = {
  'empty skeleton counts as absent, blocks kept': ['stories: {}', 'routing', 'gates', 'state_machine'],
  'Done needs proof, else review': ['no proof found', '`review`'],
  'duplicate IDs stop and ask': ['US-150b'],
  'finished sprints are archived': ['archived_sprints.', 'points_committed', 'points_delivered', 'sprint_id: null'],
};

describe.each(layers)('migrate safety rules — $name', ({ file }) => {
  const text = read(file);
  for (const [rule, tokens] of Object.entries(RULES)) {
    it(rule, () => {
      for (const t of tokens) expect(text).toContain(t);
    });
  }
  it('--analyze detects duplicate IDs too', () => {
    const start = text.indexOf('## --analyze');
    const analyze = text.slice(start, text.indexOf('\n## ', start + 1));
    expect(analyze).toContain('US-150');
  });
});
