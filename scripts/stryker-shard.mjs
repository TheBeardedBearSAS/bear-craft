/**
 * stryker-shard.mjs — Split the mutated files into shards, so that each CI job stays short.
 *
 * Files listed in stryker-weights.json are spread by weight; any other file goes to a shard
 * derived from its path, so that adding a file never moves the others.
 *
 * @module scripts/stryker-shard
 */
import { globSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { matchesGlob, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export function expandMutate(patterns) {
  const excluded = patterns.filter((p) => p.startsWith('!')).map((p) => p.slice(1));
  return globSync(
    patterns.filter((p) => !p.startsWith('!')),
    { cwd: ROOT }
  )
    .map((file) => file.split(sep).join('/'))
    .filter((file) => !excluded.some((pattern) => matchesGlob(file, pattern)))
    .sort();
}

export function shardFiles(files, total, weights) {
  const shards = Array.from({ length: total }, () => ({ load: 0, files: [] }));
  const weighted = Object.keys(weights).sort((a, b) => weights[b] - weights[a] || a.localeCompare(b));
  const target = new Map();
  for (const file of weighted) {
    const lightest = shards.reduce((best, shard) => (shard.load < best.load ? shard : best), shards[0]);
    lightest.load += weights[file];
    target.set(file, lightest);
  }
  for (const file of files) {
    const shard = target.get(file) ?? shards[createHash('sha256').update(file).digest().readUInt32BE(0) % total];
    shard.files.push(file);
  }
  return shards.map((shard) => shard.files.sort((a, b) => a.localeCompare(b)));
}

export function shardMutate(patterns, spec) {
  const [, index, total] = /^(\d+)\/(\d+)$/.exec(spec)?.map(Number) ?? [];
  if (!(index >= 1 && index <= total)) {
    throw new Error(`STRYKER_SHARD must be "<index>/<total>" with 1 <= index <= total, got "${spec}"`);
  }
  const { weights } = JSON.parse(readFileSync(new URL('./stryker-weights.json', import.meta.url), 'utf8'));
  return shardFiles(expandMutate(patterns), total, weights)[index - 1];
}
