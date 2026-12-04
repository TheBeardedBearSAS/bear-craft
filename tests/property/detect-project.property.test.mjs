import { describe, it, expect, vi } from 'vitest';
import * as fc from 'fast-check';

/**
 * Property: detectProject must be deterministic (same inputs → same outputs).
 * We mock fs so we don't need an actual filesystem.
 *
 * vi.mock is hoisted to the top of the module, so the mock is declared once at
 * the top level and reads the file presence of the current property run from a
 * hoisted holder, instead of closing over per-run variables.
 */

const fsState = vi.hoisted(() => ({ presence: {} }));

vi.mock('fs', async () => {
  const original = await vi.importActual('fs');
  // detect-project.js uses `import fs from 'fs'`: the mock must also replace `default`.
  const mocked = {
    ...original,
    existsSync: (filePath) => {
      const { presence } = fsState;
      const name = filePath.split('/').pop();
      if (name === 'composer.json') return Boolean(presence.hasComposer);
      if (name === 'pubspec.yaml') return Boolean(presence.hasPubspec);
      if (name === 'package.json') return Boolean(presence.hasPackageJson);
      if (name === 'requirements.txt' || name === 'pyproject.toml') return Boolean(presence.hasRequirements);
      if (name === 'Dockerfile' || name === 'docker-compose.yml') return Boolean(presence.hasDockerfile);
      return false;
    },
    readdirSync: () => (fsState.presence.hasCsproj ? ['app.csproj'] : []),
    readFileSync: () => '{"require":{}}',
  };
  return { ...mocked, default: mocked };
});

const { detectProject } = await import('../../cli/lib/detect-project.js');

const presenceArbitrary = fc.record({
  hasCsproj: fc.boolean(),
  hasComposer: fc.boolean(),
  hasPubspec: fc.boolean(),
  hasPackageJson: fc.boolean(),
  hasRequirements: fc.boolean(),
  hasDockerfile: fc.boolean(),
});

describe('detectProject — property-based', () => {
  it('complexity is deterministic: same file presence → same complexity', () => {
    fc.assert(
      fc.property(presenceArbitrary, (presence) => {
        fsState.presence = presence;

        const result1 = detectProject('/project');
        const result2 = detectProject('/project');

        expect(result1.complexity).toBe(result2.complexity);
        expect(result1.suggestedTechs).toEqual(result2.suggestedTechs);
      }),
      { numRuns: 20 }
    );
  });

  it('complexity is "enterprise" iff more than 2 techs are detected', () => {
    fc.assert(
      fc.property(presenceArbitrary, (presence) => {
        fsState.presence = presence;

        const result = detectProject('/project');

        if (result.suggestedTechs.length > 2) {
          expect(result.complexity).toBe('enterprise');
        } else if (result.suggestedTechs.length === 0) {
          expect(result.complexity).toBe('quick');
        } else {
          expect(result.complexity).toBe('standard');
        }
      }),
      { numRuns: 20 }
    );
  });
});
