import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractBlocks } from '../../scripts/mobile/extract-doc-blocks.mjs';

const ROOT = join(import.meta.dirname, '../..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

describe('extractBlocks', () => {
  it('extracts the blocks that start with their path and fills the placeholders', () => {
    const md = '```ts\n// src/{Name}.ts  <- note\nexport const {Name} = 1;\n```\n\n```bash\nnpm test\n```\n';
    expect([...extractBlocks(md, { Name: 'Foo' })]).toEqual([
      ['src/Foo.ts', '// src/Foo.ts  <- note\nexport const Foo = 1;\n'],
    ]);
  });

  it('appends the blocks of a same file', () => {
    const md = '```rust\n// src/a.rs\nmod b;\n```\n```rust\n// src/a.rs (continued)\nmod c;\n```\n';
    expect(extractBlocks(md).get('src/a.rs')).toBe('// src/a.rs\nmod b;\n// src/a.rs (continued)\nmod c;\n');
  });

  it('finds the files that the iOS check needs in the documentation', () => {
    const native = [...extractBlocks(read('Dev/i18n/en/ReactNative/commands/native-module.md')).keys()];
    expect(native).toEqual(
      expect.arrayContaining(['src/native/{ModuleName}/index.ts', 'ios/{AppName}/{ModuleName}.swift'])
    );
    expect(extractBlocks(read('Dev/i18n/en/ReactNative/rules/12-performance.md')).has('components/AnimatedBox.tsx')).toBe(true);
    const tauri = extractBlocks(read('Dev/i18n/base/Tauri/templates/command.md'));
    expect(tauri.get('src-tauri/src/commands/notes.rs')).toContain('fn export_all');
    expect(tauri.get('src-tauri/src/lib.rs')).toContain('commands::notes::export_all');
  });

  it.each(['en', 'fr', 'es', 'de', 'pt'])('registers the Swift module from a compiled file, not from a header (%s)', (lang) => {
    const files = extractBlocks(read(`Dev/i18n/${lang}/ReactNative/commands/native-module.md`));
    const registering = [...files].filter(([, code]) => code.includes('RCT_EXTERN_MODULE(')).map(([path]) => path);
    expect(registering).toEqual(['ios/{AppName}/{ModuleName}Bridge.m']);
  });
});
