import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// #347: sprint closure was undefined — `retro` and `review` left the sprint open and every run improvised
// its own closed marker. `retro --close` is the one documented step; it writes exactly the keys the
// sprint-status template documents (the same ones the Kanban writes when it closes a sprint).
const ROOT = path.resolve(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const layers = [
  { name: '.claude', file: '.claude/commands/bear-workflow/retro.md' },
  ...LANGS.map((lang) => ({ name: `Dev/i18n/${lang}`, file: `Dev/i18n/${lang}/Workflow/commands/retro.md` })),
];

// Keys of the canonical closure. The retro step must name every one of them, and the template must document them.
const CLOSURE_KEYS = [
  'metadata.closed_date',
  'archived_sprints',
  'points_committed',
  'points_delivered',
  'sprint_id',
  'cross_cutting_tasks',
];

describe('retro --close (#347)', () => {
  describe.each(layers)('$name', ({ file }) => {
    const text = read(file);

    it('declares the --close argument', () => {
      expect(text).toContain('/bear-workflow:retro 5 --close');
    });

    it.each(CLOSURE_KEYS)('writes %s', (key) => {
      expect(text).toContain(key);
    });

    it('writes the closed marker last, so a replay finishes an interrupted closure', () => {
      expect(text).toContain('<!-- closure:replayable -->');
    });

    it('never adds a competing status: closed marker', () => {
      expect(text).not.toMatch(/^\s*status:\s*"?closed"?\s*$/m);
    });

    it('points to the next sprint', () => {
      expect(text).toContain('/bear-workflow:start {N+1}');
    });
  });

  describe.each(LANGS)('template Project/i18n/%s', (lang) => {
    const template = read(`Project/i18n/${lang}/templates/sprint-status.md`);

    it.each(CLOSURE_KEYS)('documents %s', (key) => {
      expect(template).toContain(key.split('.').pop());
    });

    it('names retro --close as the step that writes the closed marker', () => {
      expect(template).toContain('/bear-workflow:retro N --close');
    });
  });
});
