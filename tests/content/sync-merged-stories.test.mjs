import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// #345: nothing moved a story from `review` to `done` once its PR was merged, so the sprint-status
// board kept listing merged stories as "in review". `implement --sync` writes the merge once;
// `status --sync` points to it instead of repeating the procedure.
const ROOT = path.resolve(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];

const layers = [
  { name: '.claude', dir: '.claude/commands/bear-workflow' },
  ...LANGS.map((l) => ({ name: `Dev/i18n/${l}`, dir: `Dev/i18n/${l}/Workflow/commands` })),
  ...LANGS.map((l) => ({ name: `marketplaces/${l}`, dir: `marketplaces/${l}/plugins/bear-workflow/commands` })),
];

const read = (dir, file) => fs.readFileSync(path.join(ROOT, dir, file), 'utf8');

describe.each(layers)('--sync of merged stories ($name)', ({ dir }) => {
  it('implement specifies the sync once, with every field it writes', () => {
    const md = read(dir, 'implement.md');
    expect(md).toContain('--sync');
    expect(md).toContain('gh pr view');
    expect(md).toContain('--json state,mergeCommit,mergedAt,number');
    for (const field of ['merged_at', 'merge_sha', 'approved_by: merge']) expect(md).toContain(field);
    expect(md).toContain('review.approved');
  });

  it('status exposes --sync and points to implement without re-specifying it', () => {
    const md = read(dir, 'status.md');
    expect(md).toContain('--sync');
    expect(md).toContain('/bear-workflow:implement --sync');
    expect(md).not.toContain('--json state,mergeCommit');
    expect(md).not.toContain('merge_sha');
  });
});

describe.each(LANGS)('sprint-status template documents the merge fields (%s)', (lang) => {
  it('lists merged_at, merge_sha and review.approved_by', () => {
    const md = fs.readFileSync(path.join(ROOT, `Project/i18n/${lang}/templates/sprint-status.md`), 'utf8');
    for (const field of ['merged_at', 'merge_sha', 'approved_by']) expect(md).toContain(field);
  });
});
