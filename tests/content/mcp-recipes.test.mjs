import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');

// Ces serveurs sont publiés sur PyPI, pas sur npm : une recette `npx` exécuterait
// ce qu'un tiers publierait sous le même nom.
const PYPI_SERVERS = {
  'code-review-graph': /"command": "uvx",\s*"args": \["code-review-graph@\d+\.\d+\.\d+", "serve"\]/,
  'token-savior':
    /"command": "uvx",\s*"args": \["--from", "token-savior-recall\[mcp\]==\d+\.\d+\.\d+", "token-savior"\]/,
};

describe.each(['docs/ECOSYSTEM.md', 'docs/MCP.md'])('recettes MCP de %s', (file) => {
  const content = readFileSync(join(ROOT, file), 'utf8');

  it.each(Object.entries(PYPI_SERVERS))('%s : uvx avec version épinglée', (name, recipe) => {
    expect(content).not.toMatch(new RegExp(`"-y", "${name}`));
    expect(content).toMatch(recipe);
  });
});
