import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Installers run directly (`make install-infra-docker`, `make install-project`…) copy agents, commands, skills and
// templates into .claude/: a file of the user with one of our names must survive.
const ROOT = path.resolve(import.meta.dirname, '../..');
const TMP = path.join(ROOT, '.test-tmp', 'copy-keeps-user-files-test');
const BACKUPS = path.join(TMP, 'backups');
const INFRA = ['ansible', 'coolify', 'docker', 'frankenphp', 'hcloud', 'kubernetes', 'opentofu', 'pgbouncer'];

let project;
let n = 0;
const file = (rel) => path.join(project, '.claude', rel);
const read = (rel) => fs.readFileSync(file(rel), 'utf8');
const write = (rel, content) => {
  fs.mkdirSync(path.dirname(file(rel)), { recursive: true });
  fs.writeFileSync(file(rel), content);
};
const run = (script, ...args) => {
  const r = spawnSync('bash', [path.join(ROOT, script), '--lang=en', ...args, project], {
    encoding: 'utf8',
    cwd: ROOT,
    env: { ...process.env, BEAR_CRAFT_BACKUP_DIR: BACKUPS },
  });
  expect(r.status, r.stderr + r.stdout).toBe(0);
  return r.stdout;
};
const saved = () =>
  fs.existsSync(BACKUPS)
    ? fs
        .readdirSync(BACKUPS, { recursive: true, withFileTypes: true })
        .filter((d) => d.isFile())
        .map((d) => [d.name, fs.readFileSync(path.join(d.parentPath, d.name), 'utf8')])
    : [];
const source = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

beforeEach(() => {
  fs.rmSync(BACKUPS, { recursive: true, force: true });
  project = path.join(TMP, `p${++n}`);
  fs.mkdirSync(project, { recursive: true });
});
afterAll(() => fs.rmSync(TMP, { recursive: true, force: true }));

describe('installers run directly on a project with its own .claude/', { timeout: 60_000 }, () => {
  it.each(INFRA)('install-%s-rules.sh keeps a personal agent of the same name, twice', (tech) => {
    const agent = `agents/${tech}-architect.md`;
    write(agent, '# mine\n');
    for (let i = 0; i < 2; i++) {
      const out = run(`Infra/install-${tech}-rules.sh`);
      expect(read(agent)).toBe('# mine\n');
      expect(out).toContain(`Kept your files: .claude/${agent} (`);
    }
    expect(fs.readdirSync(file('agents')).length).toBeGreaterThan(1);
    expect(fs.readdirSync(file(`commands/bear-${tech}`)).length).toBeGreaterThan(1);
    expect(saved()).toEqual([]);
  });

  it('install-project-commands.sh keeps a personal agent and template', () => {
    write('agents/tech-lead.md', '# mine\n');
    write('templates/project/prd.md', '# mine\n');
    const out = run('Project/install-project-commands.sh');
    expect(read('agents/tech-lead.md')).toBe('# mine\n');
    expect(read('templates/project/prd.md')).toBe('# mine\n');
    expect(out).toContain('Kept your files: .claude/agents/tech-lead.md, .claude/templates/project/prd.md');
    expect(read('agents/product-owner.md')).toBe(source('Project/i18n/en/agents/product-owner.md'));
  });

  it('a technology script keeps a personal agent and skill', () => {
    write('agents/symfony-reviewer.md', '# mine\n');
    write('skills/solid-principles/SKILL.md', '# mine\n');
    const out = run('Dev/scripts/install-symfony-rules.sh');
    expect(read('agents/symfony-reviewer.md')).toBe('# mine\n');
    expect(read('skills/solid-principles/SKILL.md')).toBe('# mine\n');
    expect(out).toMatch(/Kept your files: .*skills\/solid-principles\/SKILL\.md.*agents\/symfony-reviewer\.md/);
  });
});

describe('installers run directly on an existing copy', { timeout: 60_000 }, () => {
  const AGENT = 'agents/docker-architect.md';
  const DOCKER = 'Infra/install-docker-rules.sh';
  const latest = source('Infra/i18n/en/Docker/agents/docker-architect.md');

  it('refreshes our files, in another language too, and keeps the one the user edited', () => {
    run(DOCKER);
    fs.appendFileSync(file('agents/docker-debug.md'), '\nteam\n');
    const out = run(DOCKER, '--lang=fr');
    expect(read(AGENT)).toBe(source('Infra/i18n/fr/Docker/agents/docker-architect.md'));
    expect(read('agents/docker-debug.md')).toMatch(/\nteam\n$/);
    expect(out).toContain('Kept your files: .claude/agents/docker-debug.md (');
  });

  it('a copy without record (<= 11.2.1): saves the files that differ outside the project, then refreshes them', () => {
    run(DOCKER);
    fs.rmSync(file('.bear-craft-generated'));
    write(AGENT, '# older version or edited\n');
    const out = run(DOCKER);
    expect(read(AGENT)).toBe(latest);
    expect(saved()).toEqual([['docker-architect.md', '# older version or edited\n']]);
    expect(out).toContain(`Previous .claude/${AGENT} saved: `);
    expect(out).not.toContain('Kept your files');
  });

  it('--force still replaces everything, after a backup', () => {
    write(AGENT, '# mine\n');
    run(DOCKER, '--force');
    expect(read(AGENT)).toBe(latest);
    expect(saved()).toEqual([['docker-architect.md', '# mine\n']]);
  });
});

describe('commands deleted by name', { timeout: 60_000 }, () => {
  it('a personal command in the folder of an old namespace is saved before it is removed', () => {
    const [name] = fs.readdirSync(path.join(ROOT, 'Infra/i18n/en/Docker/commands'));
    write(`commands/docker/${name}`, '# mine\n');
    run('Infra/install-docker-rules.sh');
    expect(fs.existsSync(file('commands/docker'))).toBe(false);
    expect(saved()).toEqual([[name, '# mine\n']]);
  });

  it('an exact copy of ours is removed without a backup', () => {
    const [name] = fs.readdirSync(path.join(ROOT, 'Infra/i18n/en/Docker/commands'));
    write(`commands/docker/${name}`, source(`Infra/i18n/en/Docker/commands/${name}`));
    run('Infra/install-docker-rules.sh');
    expect(fs.existsSync(file('commands/docker'))).toBe(false);
    expect(saved()).toEqual([]);
  });

  it('a retired command is saved before it is removed', () => {
    write('commands/common/add-technology.md', '# maybe mine\n');
    run('Project/install-project-commands.sh', '--commands-only');
    expect(fs.existsSync(file('commands/common/add-technology.md'))).toBe(false);
    expect(saved()).toEqual([['add-technology.md', '# maybe mine\n']]);
  });
});
