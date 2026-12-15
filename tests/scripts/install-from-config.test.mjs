import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync, execSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const SCRIPT = path.resolve(import.meta.dirname, '../../Dev/scripts/install-from-config.sh');
const hasYq = spawnSync('yq', ['--version']).status === 0;
const tmpDirs = [];

afterAll(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

// A fake `node` stands in for the CLI: it logs its arguments and, like the real `update`,
// rewrites the user files of the target.
const FAKE_NODE = `#!/usr/bin/env bash
shift
echo "$@" >> "$CALLS"
if [[ "$1" == "update" ]]; then
  echo rewritten > "$2/.claude/CLAUDE.md"
  echo rewritten > "$2/.claude/references/symfony/project-context.md"
fi
`;

const read = (file) => fs.readFileSync(file, 'utf8').trim();

function run(...options) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-from-config-'));
  tmpDirs.push(root);
  const project = path.join(root, 'project');
  fs.mkdirSync(path.join(project, '.claude/references/symfony'), { recursive: true });
  fs.writeFileSync(path.join(project, '.claude/CLAUDE.md'), 'mine\n');
  fs.writeFileSync(path.join(project, '.claude/references/symfony/project-context.md'), 'my context\n');
  fs.writeFileSync(path.join(root, 'node'), FAKE_NODE, { mode: 0o755 });
  const config = path.join(root, 'claude-projects.yaml');
  fs.writeFileSync(
    config,
    `settings:\n  default_lang: "fr"\nprojects:\n  - name: demo\n    root: ${project}\n    common: true\n    modules:\n      - path: .\n        tech: [symfony, docker]\n`
  );
  const calls = path.join(root, 'calls.log');
  const backups = path.join(root, 'backups');
  const result = spawnSync('bash', [SCRIPT, ...options, config], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${root}:${process.env.PATH}`, CALLS: calls, BEAR_CRAFT_BACKUP_DIR: backups },
  });
  return { result, project, backups, calls: fs.existsSync(calls) ? read(calls).split('\n') : [] };
}

describe.skipIf(!hasYq)('install-from-config.sh', { timeout: 60000 }, () => {
  it('installs every module when .claude/commands does not exist', () => {
    const { result, calls } = run();

    expect(result.status).toBe(0);
    expect(calls.filter((c) => c.startsWith('install'))).toHaveLength(3);
    expect(calls.some((c) => c.startsWith('update'))).toBe(false);
  });

  it('refreshes the installed rules with --force', () => {
    const { project, calls } = run('--force');

    expect(calls).toContain(`update ${project} --lang=fr`);
    expect(read(path.join(project, '.claude/CLAUDE.md'))).toBe('rewritten');
  });

  it('keeps CLAUDE.md and project-context.md with --preserve-config', () => {
    const { project } = run('--force', '--preserve-config');

    expect(read(path.join(project, '.claude/CLAUDE.md'))).toBe('mine');
    expect(read(path.join(project, '.claude/references/symfony/project-context.md'))).toBe('my context');
  });

  it('copies .claude before any change with --backup, outside the project (#346)', () => {
    const { project, backups } = run('--force', '--backup');

    expect(fs.readdirSync(project).filter((n) => n.includes('backup'))).toEqual([]);
    const [projectDir] = fs.readdirSync(backups);
    const [stamp] = fs.readdirSync(path.join(backups, projectDir));
    expect(read(path.join(backups, projectDir, stamp, '.claude', 'CLAUDE.md'))).toBe('mine');
  });

  it('leaves nothing behind in dry run', () => {
    const { project, calls } = run('--dry-run', '--force', '--backup');

    expect(calls).toHaveLength(0);
    expect(execSync(`ls -A "${project}"`, { encoding: 'utf8' }).trim()).toBe('.claude');
  });
});
