#!/usr/bin/env node
/**
 * stryker-score.mjs — Compute the mutation score from Stryker v9 JSON reports.
 *
 * Stryker v9's JSON report has no top-level `.mutationScore`, so we derive it from
 * mutant statuses: score = detected / valid * 100, where
 *   detected = Killed + Timeout
 *   valid    = detected + Survived + NoCoverage
 *
 * Usage:
 *   node scripts/stryker-score.mjs [path/to/mutation.json]
 *     Prints the score (e.g. "58.20%") or "N/A" — always exits 0 (reporting only).
 *   node scripts/stryker-score.mjs --gate <expected> <report.json...>
 *     Sums the shard reports and exits 1 when one is missing or the total score
 *     is below `thresholds.break` of stryker.config.mjs.
 *
 * @module scripts/stryker-score
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function readReport(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    console.error(`stryker-score: report unreadable (${err.message})`);
    return null;
  }
}

export function tally(reports) {
  const mutants = reports.flatMap((r) => Object.values(r.files || {}).flatMap((f) => f.mutants || []));
  const detected = mutants.filter((m) => m.status === 'Killed' || m.status === 'Timeout').length;
  const undetected = mutants.filter((m) => m.status === 'Survived' || m.status === 'NoCoverage').length;
  return { detected, valid: detected + undetected };
}

export function formatScore({ detected, valid }) {
  return valid ? `${((detected / valid) * 100).toFixed(2)}%` : 'N/A';
}

export function gate(reports, expected, breakAt) {
  const found = reports.filter(Boolean);
  if (found.length !== expected) {
    return { ok: false, message: `Expected ${expected} reports, got ${found.length}` };
  }
  const total = tally(found);
  return {
    ok: total.valid > 0 && (total.detected / total.valid) * 100 >= breakAt,
    message: `Mutation score: ${formatScore(total)} (break ${breakAt}%)`,
  };
}

async function main([first, ...rest]) {
  if (first !== '--gate') {
    const report = readReport(first || 'reports/mutation/mutation.json');
    console.log(report ? formatScore(tally([report])) : 'N/A');
    return;
  }
  const [expected, ...paths] = rest;
  const { default: config } = await import('../stryker.config.mjs');
  const result = gate(paths.map(readReport), Number(expected), config.thresholds.break);
  console.log(result.message);
  process.exitCode = result.ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
