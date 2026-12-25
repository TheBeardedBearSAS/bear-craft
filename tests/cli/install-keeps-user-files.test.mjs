import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { installFakeClaude } from '../helpers/fake-claude.mjs';

// `bear-craft install` then `update` on a project that already has its own .claude/ (real CLI and scripts,
// fake claude): nothing of the user may be replaced or removed.
const ROOT = path.resolve(import.meta.dirname, '../..');
const TMP = path.join(ROOT, '.test-tmp', 'install-keeps-user-files-test');
const MINE = [
  'CLAUDE.md',
  '.claude/CLAUDE.md',
  '.claude/INDEX.md',
  '.claude/context.yaml',
  '.claude/agents/accessibility-expert.md', // name of an agent we ship
  '.claude/agents/my-agent.md',
  '.claude/commands/common/init.md', // name of a command we ship
  '.claude/skills/solid-principles/SKILL.md', // name of a skill we ship
  '.claude/hooks/guard-network.sh', // name of a hook we ship
  '.claude/rules/mine.md',
];
const contentOf = (rel) => `# my own ${rel}\n`;
const HOOK = 'bash "$CLAUDE_PROJECT_DIR/.claude/hooks/guard-network.sh"';

let fake;
const cli = (...args) => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'cli/index.js'), ...args], {
    encoding: 'utf8',
    env: { ...fake.env(), BEAR_CRAFT_BACKUP_DIR: path.join(TMP, 'backups') },
  });
  expect(r.status, r.stdout + r.stderr).toBe(0);
  return r.stdout.replace(/\x1b\[[0-9;]*m/g, '');
};
const mineIn = (project) => MINE.map((rel) => [rel, fs.readFileSync(path.join(project, rel), 'utf8')]);
const untouched = MINE.map((rel) => [rel, contentOf(rel)]);

beforeAll(() => {
  fs.rmSync(TMP, { recursive: true, force: true });
  fake = installFakeClaude(path.join(TMP, 'bin'));
});
afterAll(() => fs.rmSync(TMP, { recursive: true, force: true }));

describe('bear-craft install on a project with its own .claude/', { timeout: 120_000 }, () => {
  it('keeps every user file through install, update and a second install, with a clear warning', () => {
    const project = path.join(TMP, 'mine');
    for (const rel of MINE) {
      fs.mkdirSync(path.dirname(path.join(project, rel)), { recursive: true });
      fs.writeFileSync(path.join(project, rel), contentOf(rel));
    }
    const settings = path.join(project, '.claude/settings.json');
    const hooks = { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: HOOK }] }] };
    fs.writeFileSync(settings, JSON.stringify({ hooks }));

    const first = cli('install', project, '--tech=symfony', '--lang=fr', '--yes');
    expect(mineIn(project)).toEqual(untouched);
    expect(first).toContain('Kept your files: .claude/CLAUDE.md, .claude/INDEX.md, .claude/context.yaml');
    expect(first).toMatch(/same name as a Bear Craft file.*agents\/accessibility-expert\.md/);
    expect(JSON.parse(fs.readFileSync(settings, 'utf8')).hooks).toEqual(hooks);

    const updated = cli('update', project);
    expect(mineIn(project)).toEqual(untouched);
    expect(updated).toContain('[WARN] Kept your files: .claude/INDEX.md, .claude/context.yaml');

    cli('install', project, '--tech=symfony,react', '--lang=fr', '--yes');
    expect(mineIn(project)).toEqual(untouched);
  });

  it('update keeps the rules and the project context of the team, and names them', () => {
    const project = path.join(TMP, 'team');
    const rule = path.join(project, '.claude/rules/07-testing.md');
    const context = path.join(project, '.claude/references/symfony/project-context.md');
    fs.mkdirSync(path.dirname(rule), { recursive: true });
    fs.writeFileSync(rule, '# my rule\n');
    cli('install', project, '--tech=symfony', '--lang=fr', '--yes');
    fs.writeFileSync(context, '# filled by the team\n');

    const out = cli('update', project);

    expect(fs.readFileSync(rule, 'utf8')).toBe('# my rule\n');
    expect(fs.readFileSync(context, 'utf8')).toBe('# filled by the team\n');
    expect(out).toContain('Kept your files: .claude/rules/07-testing.md (');
    expect(out).toContain('Kept your files: .claude/references/symfony/project-context.md (');
  });

  it('install leaves the framework last on a project installed before the php base layer was added (#269)', () => {
    const project = path.join(TMP, 'older-symfony');
    const claude = path.join(project, '.claude');
    fs.mkdirSync(path.join(claude, 'references/symfony'), { recursive: true });
    fs.writeFileSync(path.join(claude, 'INDEX.md'), '# Claude-Craft Rules Index - Symfony\n');
    fs.writeFileSync(path.join(claude, 'context.yaml'), '# Claude-Craft Context Configuration\n');
    cli('install', project, '--tech=symfony', '--lang=fr', '--yes');
    expect(fs.readFileSync(path.join(claude, 'INDEX.md'), 'utf8')).toContain('# Bear-Craft Rules Index - Symfony');
  });

  it('update still refreshes what Bear Craft generated, with the framework last', () => {
    const project = path.join(TMP, 'empty');
    fs.mkdirSync(project);
    const out = cli('install', project, '--tech=symfony', '--lang=fr', '--yes');
    expect(out).not.toContain('Kept your files');
    const index = path.join(project, '.claude/INDEX.md');
    const claudeMd = path.join(project, '.claude/CLAUDE.md');
    const generated = fs.readFileSync(index, 'utf8');
    expect(generated).toContain('Rules Index - Symfony');
    expect(fs.readFileSync(claudeMd, 'utf8')).toContain('- Symfony Project');

    // files of a version without record
    fs.rmSync(path.join(project, '.claude/.bear-craft-generated'));
    fs.writeFileSync(index, '# Bear-Craft Rules Index - Symfony\n\nold version\n');
    fs.rmSync(claudeMd);
    const updated = cli('update', project);
    expect(fs.readFileSync(index, 'utf8')).toBe(generated);
    expect(fs.readFileSync(claudeMd, 'utf8')).toContain('- Symfony Project');
    expect(updated).not.toContain('Kept your files');
  });
});
