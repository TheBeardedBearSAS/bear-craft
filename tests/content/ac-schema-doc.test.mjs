import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// acceptance_criteria is read by the INVEST [V] and story-DoD gates: the schema
// documentation must declare it, otherwise agents omit it and the gates always fail.
const ROOT = path.resolve(import.meta.dirname, '../..');
const LANGS = ['en', 'fr', 'es', 'de', 'pt'];
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

describe.each(LANGS)('sprint-status schema doc (%s)', (lang) => {
  it('documents acceptance_criteria total/validated in the YAML example and rules', () => {
    const doc = read(`Project/i18n/${lang}/templates/sprint-status.md`);
    expect(doc).toMatch(/acceptance_criteria:\s*\n\s+total: \d+\s*\n\s+validated: \d+/);
    expect(doc).toMatch(/`stories\.<id>\.acceptance_criteria`/);
    expect(doc).toMatch(/validated.{0,6}<=.{0,6}total/);
  });
  it('/bear-workflow:start registers acceptance_criteria in the story entry', () => {
    const start = read(`Dev/i18n/${lang}/Workflow/commands/start.md`);
    expect(start).toMatch(/acceptance_criteria/);
  });
});
