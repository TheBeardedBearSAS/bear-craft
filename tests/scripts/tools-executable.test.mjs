import { describe, expect, it } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const TOOLS = fileURLToPath(new URL('../../Tools', import.meta.url));

// Tools/<tool>/<script>.sh are entry points, documented as ./<script>.sh.
// Sourced files live deeper (Tools/<tool>/lib/, Tools/i18n/<tool>/) or in Tools/lib/.
const entryPoints = readdirSync(TOOLS, { withFileTypes: true })
  .filter((dir) => dir.isDirectory() && dir.name !== 'lib')
  .flatMap((dir) =>
    readdirSync(path.join(TOOLS, dir.name))
      .filter((file) => file.endsWith('.sh'))
      .map((file) => path.join(dir.name, file))
  );

describe('Tools entry points', () => {
  it('finds the scripts', () => {
    expect(entryPoints).toContain(path.join('MultiAccount', 'claude-accounts.sh'));
  });

  it.each(entryPoints)('%s is executable', (script) => {
    expect(statSync(path.join(TOOLS, script)).mode & 0o111).not.toBe(0);
  });
});
