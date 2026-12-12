import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { scanPlugin, pluginDirs } from '../../scripts/verify-plugin-references.mjs';

// Un plugin est copié seul dans le cache de l'utilisateur : toute citation hors du plugin ou vers un
// fichier absent est cassée à l'installation (régression bear-symfony : skills → ../../references/symfony/*.md).
const ROOT = path.resolve(import.meta.dirname, '../..');
const SCRIPT = path.join(ROOT, 'scripts/verify-plugin-references.mjs');
const TMP = path.join(ROOT, '.test-tmp', 'verify-plugin-references-test');

const write = (rel, text) => {
  const file = path.join(TMP, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};
const plugin = (name) => path.join(TMP, 'en', 'plugins', name);

beforeAll(() => {
  fs.rmSync(TMP, { recursive: true, force: true });
  write('en/plugins/ok/skills/s/SKILL.md', 'See ../../references/x/a.md and ${CLAUDE_PLUGIN_ROOT}/references/x/a.md\n');
  write('en/plugins/ok/references/x/a.md', '# a\n');
  write('en/plugins/ok/commands/c.md', 'Code sample: ../../domain/entities/ and ../review-auth\n');
  write('en/plugins/bad/skills/s/SKILL.md', 'See ../../references/x/missing.md\n');
  write('en/plugins/bad/commands/c.md', 'Read ${CLAUDE_PLUGIN_ROOT}/rules/gone.md\n');
  write('en/plugins/bad/agents/a.md', 'Up and out: ../../../other/references/x/a.md and ../../../rules/r.md\n');
  write('en/plugins/bad/references/p.md', 'Project file .claude/rules/07-testing.md\n');
});
afterAll(() => fs.rmSync(TMP, { recursive: true, force: true }));

describe('verify-plugin-references : scanPlugin', () => {
  it('accepte les citations résolues et ignore les exemples de code', () => {
    expect(scanPlugin(plugin('ok'))).toEqual([]);
  });

  it('signale fichier manquant, ${CLAUDE_PLUGIN_ROOT} manquant, sortie du plugin et chemin .claude/ du projet', () => {
    const found = scanPlugin(plugin('bad')).map((v) => `${v.cause}|${v.file}|${v.ref}`);
    expect(found).toEqual(
      expect.arrayContaining([
        'missing|skills/s/SKILL.md|../../references/x/missing.md',
        'missing|commands/c.md|${CLAUDE_PLUGIN_ROOT}/rules/gone.md',
        'outside-plugin|agents/a.md|../../../rules/r.md',
        'project-path|references/p.md|.claude/rules/07-testing.md',
      ])
    );
  });

  it('pluginDirs liste <lang>/plugins/*', () => {
    expect(pluginDirs(TMP).map((d) => path.basename(d))).toEqual(['bad', 'ok']);
  });
});

describe('verify-plugin-references : CLI', () => {
  const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf8' });

  it('échoue (code 1) sur un arbre qui cite hors plugin ou un fichier absent', () => {
    const r = run('--root', TMP);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('missing.md');
  });

  it('les plugins publiés dans marketplaces/ sont autonomes (aucune citation cassée inconnue)', () => {
    const r = run();
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
  });

  it('bear-symfony embarque chaque fichier que ses skills citent', () => {
    for (const lang of ['en', 'fr', 'es', 'de', 'pt']) {
      const dir = path.join(ROOT, 'marketplaces', lang, 'plugins', 'bear-symfony');
      expect(fs.existsSync(path.join(dir, 'references/symfony/testing.md')), lang).toBe(true);
      expect(fs.existsSync(path.join(dir, 'references/symfony/security.md')), lang).toBe(true);
      expect(
        scanPlugin(dir).filter((v) => v.cause !== 'project-path'),
        lang
      ).toEqual([]);
    }
  });
});
