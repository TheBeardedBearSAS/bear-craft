import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 10.0.0 renamed claude-craft to bear-craft and kept the old names as aliases during 10.x.
 * 11.0 removes them (docs/MIGRATION-v11.md): none may come back.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('legacy claude-craft aliases are removed in 11.0', () => {
  it('ships only the bear-craft binary', () => {
    const { bin } = JSON.parse(read('package.json'));
    expect(Object.keys(bin)).toEqual(['bear-craft']);
  });

  it('drops the legacy binary notice module', () => {
    expect(fs.existsSync(path.join(root, 'cli/lib/legacy-name.js'))).toBe(false);
  });

  it('no longer exports ClaudeCraftCLI', async () => {
    const mod = await import('../../cli/index.js');
    expect(mod.BearCraftCLI).toBeTypeOf('function');
    expect(mod).not.toHaveProperty('ClaudeCraftCLI');
  });

  it.each([
    'completions/_bear-craft',
    'completions/bear-craft.bash',
    'completions/bear-craft.fish',
    'Tools/RTK/install-rtk.sh',
    'website/.vitepress/theme/LandingPage.vue',
  ])('%s has no claude-craft fallback', (rel) => {
    expect(read(rel)).not.toMatch(/claude[-_]craft/);
  });
});
