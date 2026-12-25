import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach, vi } from 'vitest';
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { migrateLegacyInstall, shippedFiles } from '../../cli/lib/migrate-legacy.js';

// A copy-based installation (what 9.x and 10.0 pre-releases wrote) is produced by the REAL full installers,
// then migrated: our files go, the user's stay.
const ROOT = path.resolve(import.meta.dirname, '../..');
const TMP = path.join(ROOT, '.test-tmp', 'migrate-legacy-test');

const sh = (script, args) => {
  const r = spawnSync('bash', [path.join(ROOT, script), '--lang=en', ...args], { encoding: 'utf8', cwd: ROOT });
  expect(r.status, r.stderr).toBe(0);
};
const exists = (project, rel) => fs.existsSync(path.join(project, '.claude', rel));
const messages = () => ({ logs: [], warns: [] });

function copyInstall(name, { hooks = 'full,memory', legacyLayout = false } = {}) {
  const project = path.join(TMP, name);
  fs.mkdirSync(project, { recursive: true });
  sh('Dev/scripts/install-common-rules.sh', [`--hooks=${hooks}`, '--force', project]);
  sh('Dev/scripts/install-react-rules.sh', ['--force', project]);
  sh('Infra/install-docker-rules.sh', ['--force', project]);
  sh('Project/install-project-commands.sh', ['--skip-common', '--force', project]);
  if (legacyLayout) {
    const base = path.join(project, '.claude/commands');
    for (const d of fs.readdirSync(base)) fs.renameSync(path.join(base, d), path.join(base, d.replace(/^bear-/, '')));
  }
  return project;
}

beforeAll(() => {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });
});
afterAll(() => fs.rmSync(TMP, { recursive: true, force: true }));

describe('migrateLegacyInstall', { timeout: 120_000 }, () => {
  it('recognises our files from the marketplace, the sources and the removed-commands manifest', () => {
    const ours = shippedFiles(ROOT, 'en');
    for (const key of [
      'commands/react/check.md',
      'commands/react/check-security.md', // scheduled stub
      'commands/docker/docker-architecture.md', // renamed infra command
      'agents/tdd-coach.md',
      'skills/solid-principles/SKILL.md',
      'hooks/guard-network.sh',
      'hooks/memory-lifecycle/_db.sh',
      'templates/project/prd.md',
    ]) {
      expect(ours.has(key), key).toBe(true);
    }
  });

  it('removes every shipped file of a full copy installation and the folders left empty', () => {
    const project = copyInstall('clean');
    expect(exists(project, 'agents/tdd-coach.md')).toBe(true);
    expect(exists(project, 'hooks/guard-network.sh')).toBe(true);
    const m = messages();
    const res = migrateLegacyInstall({
      target: project,
      lang: 'en',
      cliRoot: ROOT,
      log: (x) => m.logs.push(x),
      warn: (x) => m.warns.push(x),
    });

    for (const dir of ['commands', 'agents', 'skills', 'templates', 'checklists', 'hooks']) {
      expect(exists(project, dir), dir).toBe(false);
    }
    expect(res.kept).toEqual([]);
    expect(res.removed).toBeGreaterThan(100);
    expect(m.warns).toEqual([]);
    // rules and references are not touched: the CLI keeps copying them
    expect(exists(project, 'rules/01-workflow-analysis.md')).toBe(true);
    expect(exists(project, 'references/react/checks/all.md')).toBe(true);
  });

  it('also migrates the pre-10.0 layout (commands/<ns>/ without the bear- prefix)', () => {
    const project = copyInstall('legacy-layout', { legacyLayout: true });
    expect(exists(project, 'commands/common')).toBe(true);
    migrateLegacyInstall({ target: project, lang: 'en', cliRoot: ROOT });
    expect(exists(project, 'commands')).toBe(false);
  });

  it('keeps the files the user added, warns, and still removes ours around them', () => {
    const project = copyInstall('mixed', { legacyLayout: true });
    fs.writeFileSync(path.join(project, '.claude/commands/common/my-own.md'), '# mine\n');
    fs.writeFileSync(path.join(project, '.claude/agents/my-agent.md'), '# mine\n');
    fs.mkdirSync(path.join(project, '.claude/skills/my-skill'), { recursive: true });
    fs.writeFileSync(path.join(project, '.claude/skills/my-skill/SKILL.md'), '# mine\n');
    fs.mkdirSync(path.join(project, '.claude/skills/community/third-party'), { recursive: true });
    fs.writeFileSync(path.join(project, '.claude/skills/community/third-party/SKILL.md'), '# community\n');
    fs.writeFileSync(path.join(project, '.claude/hooks/my-hook.sh'), '#!/bin/bash\n');

    const m = messages();
    const res = migrateLegacyInstall({ target: project, lang: 'en', cliRoot: ROOT, warn: (x) => m.warns.push(x) });

    expect(fs.readdirSync(path.join(project, '.claude/commands'))).toEqual(['common']);
    expect(fs.readdirSync(path.join(project, '.claude/commands/common'))).toEqual(['my-own.md']);
    expect(fs.readdirSync(path.join(project, '.claude/agents'))).toEqual(['my-agent.md']);
    expect(fs.readdirSync(path.join(project, '.claude/skills')).sort()).toEqual(['community', 'my-skill']);
    expect(exists(project, 'skills/community/third-party/SKILL.md')).toBe(true);
    expect(fs.readdirSync(path.join(project, '.claude/hooks'))).toEqual(['my-hook.sh']);
    expect(res.kept.sort()).toEqual([
      'agents/my-agent.md',
      'commands/common/my-own.md',
      'hooks/my-hook.sh',
      'skills/my-skill/SKILL.md',
    ]);
    expect(
      m.warns.some((w) => /\.claude\/commands\/common\/ kept for your files \(my-own\.md\).*\/bear-common:\*/.test(w))
    ).toBe(true);
    expect(m.warns.some((w) => w.includes('.claude/agents/ kept for your files (my-agent.md)'))).toBe(true);
  });

  it('removes the hooks we merged into settings.json and keeps the user settings and hooks', () => {
    const project = copyInstall('hooks');
    const file = path.join(project, '.claude/settings.json');
    const settings = JSON.parse(fs.readFileSync(file, 'utf8'));
    expect(JSON.stringify(settings.hooks)).toContain('guard-network.sh');
    expect(JSON.stringify(settings.hooks)).toContain('memory-lifecycle');
    settings.hooks.PreToolUse.push({ matcher: 'Bash', hooks: [{ type: 'command', command: 'bash ./my-check.sh' }] });
    fs.writeFileSync(file, JSON.stringify(settings));

    const res = migrateLegacyInstall({ target: project, lang: 'en', cliRoot: ROOT });

    const out = JSON.parse(fs.readFileSync(file, 'utf8'));
    expect(res.hooksRemoved).toBeGreaterThanOrEqual(10);
    expect(JSON.stringify(out.hooks)).not.toContain('guard-network.sh');
    expect(JSON.stringify(out.hooks)).not.toContain('memory-lifecycle');
    expect(JSON.stringify(out.hooks)).not.toContain('context-essentials');
    expect(JSON.stringify(out.hooks)).toContain('./my-check.sh');
    expect(out.permissions).toEqual(settings.permissions);
  });

  it('drops the hooks key once nothing is left in it', () => {
    const project = copyInstall('hooks-empty');
    migrateLegacyInstall({ target: project, lang: 'en', cliRoot: ROOT });
    expect(JSON.parse(fs.readFileSync(path.join(project, '.claude/settings.json'), 'utf8')).hooks).toBeUndefined();
  });

  it('is a no-op on a project that already uses plugins only', () => {
    const project = path.join(TMP, 'plugins-only');
    fs.mkdirSync(path.join(project, '.claude/rules'), { recursive: true });
    fs.writeFileSync(path.join(project, '.claude/rules/x.md'), '#');
    const res = migrateLegacyInstall({ target: project, lang: 'en', cliRoot: ROOT });
    expect(res).toEqual({ removed: 0, kept: [], hooksRemoved: 0 });
    expect(exists(project, 'rules/x.md')).toBe(true);
  });
});

// A name shared with one of our files does not make it ours.
describe('migrateLegacyInstall and files named like ours', { timeout: 120_000 }, () => {
  const AGENT = 'agents/accessibility-expert.md';
  const backups = path.join(TMP, 'backups');
  const write = (project, rel, content) => {
    fs.mkdirSync(path.dirname(path.join(project, '.claude', rel)), { recursive: true });
    fs.writeFileSync(path.join(project, '.claude', rel), content);
  };
  const read = (project, rel) => fs.readFileSync(path.join(project, '.claude', rel), 'utf8');
  const migrate = (target, opts = {}) => {
    const warns = [];
    const res = migrateLegacyInstall({ target, lang: 'en', cliRoot: ROOT, warn: (x) => warns.push(x), ...opts });
    return { ...res, warns };
  };
  const savedFiles = () =>
    fs.existsSync(backups)
      ? fs.readdirSync(backups, { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
      : [];
  // What identifies a copy-based installation (the real scripts are exercised in the block above).
  const oldInstall = (name) => {
    const project = path.join(TMP, name);
    write(project, 'references/base/solid-principles.md', '#\n');
    write(
      project,
      'commands/common/init.md',
      fs.readFileSync(path.join(ROOT, 'Dev/i18n/base/Common/commands/init.md'))
    );
    return project;
  };

  beforeEach(() => vi.stubEnv('BEAR_CRAFT_BACKUP_DIR', backups));
  afterEach(() => {
    vi.unstubAllEnvs();
    fs.rmSync(backups, { recursive: true, force: true });
  });

  it('keeps them, with a warning, when the project never was a copy-based installation', () => {
    const project = path.join(TMP, 'homonyms');
    write(project, AGENT, '# my own agent\n');
    write(project, 'commands/common/init.md', '# my own command\n');
    write(project, 'commands/react/check-security.md', '# name of a retired command\n');
    // what the install scripts wrote just before must not make the project look like an old installation
    write(project, 'references/base/solid-principles.md', '#\n');

    const res = migrate(project, { copyInstall: false });

    expect(res.removed).toBe(0);
    expect(read(project, AGENT)).toBe('# my own agent\n');
    expect(res.kept.sort()).toEqual([AGENT, 'commands/common/init.md', 'commands/react/check-security.md']);
    expect(res.warns.some((w) => w.includes('same name as a Bear Craft file') && w.includes(AGENT))).toBe(true);
    expect(savedFiles()).toEqual([]);
  });

  it('keeps them once the project uses the plugins (.bear-craft/install.json)', () => {
    const project = path.join(TMP, 'homonyms-plugins');
    write(project, AGENT, '# my own agent\n');
    write(project, 'commands/common/mine.md', '# mine\n');
    write(project, 'references/base/solid-principles.md', '#\n');
    fs.mkdirSync(path.join(project, '.bear-craft'));
    fs.writeFileSync(path.join(project, '.bear-craft/install.json'), '{"lang":"en","techs":[],"infra":[]}');
    expect(migrate(project).removed).toBe(0);
    expect(read(project, AGENT)).toBe('# my own agent\n');
  });

  it('still removes an exact copy of a file we ship', () => {
    const project = path.join(TMP, 'exact-copy');
    write(project, AGENT, fs.readFileSync(path.join(ROOT, 'Dev/i18n/en/Common', AGENT), 'utf8'));
    expect(migrate(project).removed).toBe(1);
    expect(exists(project, AGENT)).toBe(false);
  });

  it('moves them out of the project in a copy-based installation: older version or user edit, nothing is lost', () => {
    const project = oldInstall('older-version');
    write(project, AGENT, '# older or edited\n');

    const res = migrate(project);

    expect(exists(project, 'agents')).toBe(false);
    const saved = savedFiles();
    expect(saved.map((d) => d.name)).toEqual(['accessibility-expert.md']);
    expect(fs.readFileSync(path.join(saved[0].parentPath, saved[0].name), 'utf8')).toBe('# older or edited\n');
    const warning = res.warns.find((w) => w.includes('differ from this version'));
    expect(warning).toContain(AGENT);
    expect(warning).toContain(path.dirname(saved[0].parentPath));
  });

  it('shortens the list when many files differ', () => {
    const project = oldInstall('many-differ');
    const names = fs.readdirSync(path.join(ROOT, 'Dev/i18n/en/Common/agents')).slice(0, 12);
    for (const name of names) write(project, `agents/${name}`, 'old\n');
    expect(migrate(project).warns.find((w) => w.includes('differ from this version'))).toMatch(
      /^12 file\(s\).*, and 2 more\. /
    );
  });

  it('keeps the file in the project when it cannot be saved', () => {
    const project = oldInstall('no-backup');
    write(project, AGENT, '# older or edited\n');
    fs.writeFileSync(path.join(TMP, 'a-file'), '');
    vi.stubEnv('BEAR_CRAFT_BACKUP_DIR', path.join(TMP, 'a-file'));
    expect(migrate(project).kept).toEqual([AGENT]);
    expect(read(project, AGENT)).toBe('# older or edited\n');
  });

  it('never removes a symbolic link, even a broken one', () => {
    const project = path.join(TMP, 'links');
    fs.mkdirSync(path.join(project, '.claude/agents'), { recursive: true });
    fs.symlinkSync('../../missing.md', path.join(project, '.claude', AGENT));
    expect(migrate(project).kept).toEqual([AGENT]);
    expect(fs.lstatSync(path.join(project, '.claude', AGENT)).isSymbolicLink()).toBe(true);
  });

  it('keeps the settings.json entry of a hook script it keeps', () => {
    const project = path.join(TMP, 'own-hook');
    write(project, 'hooks/guard-network.sh', '#!/bin/bash\n# mine\n');
    const hook = (name) => ({ type: 'command', command: `bash "$CLAUDE_PROJECT_DIR/.claude/hooks/${name}"` });
    const own = { matcher: 'Bash', hooks: [hook('guard-network.sh')] };
    write(
      project,
      'settings.json',
      JSON.stringify({ hooks: { PreToolUse: [own], Stop: [{ hooks: [hook('quality-gate.sh')] }] } })
    );
    expect(migrate(project).hooksRemoved).toBe(1);
    expect(JSON.parse(read(project, 'settings.json')).hooks).toEqual({ PreToolUse: [own] });
  });
});

describe('migrateLegacyInstall path safety (SonarCloud S8707)', () => {
  it('refuses a system directory and an invalid language before touching anything', () => {
    expect(() => migrateLegacyInstall({ target: '/etc', lang: 'en', cliRoot: ROOT })).toThrow(/system directory/);
    expect(() => migrateLegacyInstall({ target: TMP, lang: '../x', cliRoot: ROOT })).toThrow(/Invalid --lang/);
  });
});
