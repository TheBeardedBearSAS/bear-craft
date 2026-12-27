#!/usr/bin/env node
/**
 * Writes the code blocks of a Markdown file to disk, so that a build checks the documented code itself.
 * A block is extracted when its first line is a comment holding its path ("// src/lib/ipc.ts").
 * Several blocks with the same path are appended.
 *
 * Usage: extract-doc-blocks.mjs <file.md> <directory> [--only <path>] [Placeholder=value ...]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const BLOCK = /^```\w+\n(\/\/ (\S+\/\S+\.\w+)[^\n]*\n.*?)^```$/gms;

export function extractBlocks(markdown, values = {}) {
  const fill = (text) =>
    Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{${key}}`, value), text);
  const files = new Map();
  for (const [, code, path] of markdown.matchAll(BLOCK)) {
    const target = fill(path);
    files.set(target, (files.get(target) ?? '') + fill(code));
  }
  return files;
}

function main([source, directory, ...rest]) {
  const only = rest[0] === '--only' ? rest.splice(0, 2)[1] : undefined;
  const values = Object.fromEntries(rest.map((pair) => pair.split(/=(.*)/s).slice(0, 2)));
  const files = [...extractBlocks(readFileSync(source, 'utf8'), values)].filter(([path]) => !only || path === only);
  if (files.length === 0) throw new Error(`no code block to extract from ${source}`);
  const root = resolve(directory);
  for (const [path, code] of files) {
    const target = join(root, path);
    if (!target.startsWith(root + sep)) throw new Error(`path outside the directory: ${path}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, code);
    console.log(path);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
