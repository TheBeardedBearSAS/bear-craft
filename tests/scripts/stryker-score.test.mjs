import { describe, it, expect, afterAll } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tally, formatScore, gate, readReport } from '../../scripts/stryker-score.mjs';

const report = (...statuses) => ({ files: { 'a.js': { mutants: statuses.map((status) => ({ status })) } } });

describe('tally', () => {
  it('counts Killed and Timeout as detected, Survived and NoCoverage as undetected', () => {
    const reports = [report('Killed', 'Timeout', 'Survived'), report('NoCoverage', 'RuntimeError', 'Ignored')];

    expect(tally(reports)).toEqual({ detected: 2, valid: 4 });
  });

  it('accepts a report without files or mutants', () => {
    expect(tally([{}, { files: { 'a.js': {} } }])).toEqual({ detected: 0, valid: 0 });
  });
});

describe('formatScore', () => {
  it('prints two decimals', () => {
    expect(formatScore({ detected: 2, valid: 3 })).toBe('66.67%');
  });

  it('prints N/A without any valid mutant', () => {
    expect(formatScore({ detected: 0, valid: 0 })).toBe('N/A');
  });
});

describe('gate', () => {
  it('passes at the threshold', () => {
    const reports = [report(...Array(11).fill('Killed'), ...Array(9).fill('Survived'))];

    expect(gate(reports, 1, 55)).toEqual({ ok: true, message: 'Mutation score: 55.00% (break 55%)' });
  });

  // Sum of mutants, not mean of percentages: 1/1 and 1/9 give 20 %, not 55.6 %.
  it('sums the mutants of all reports', () => {
    const reports = [report('Killed'), report('Killed', ...Array(8).fill('Survived'))];

    expect(gate(reports, 2, 55)).toEqual({ ok: false, message: 'Mutation score: 20.00% (break 55%)' });
  });

  it('fails when a report is missing', () => {
    expect(gate([report('Killed'), null], 2, 55)).toEqual({ ok: false, message: 'Expected 2 reports, got 1' });
    expect(gate([report('Killed')], 2, 55).ok).toBe(false);
  });

  it('fails without any valid mutant', () => {
    expect(gate([report()], 1, 55)).toEqual({ ok: false, message: 'Mutation score: N/A (break 55%)' });
  });
});

describe('readReport', () => {
  const dir = mkdtempSync(join(tmpdir(), 'stryker-score-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('reads a JSON report', () => {
    const path = join(dir, 'ok.json');
    writeFileSync(path, JSON.stringify(report('Killed')));

    expect(readReport(path)).toEqual(report('Killed'));
  });

  it('returns null for an unreadable report', () => {
    expect(readReport(join(dir, 'absent.json'))).toBeNull();
  });
});
