import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  rmSync,
  statSync,
} from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

vi.mock('../../cli/lib/colors.js', () => ({
  default: { red: '', green: '', yellow: '', blue: '', cyan: '', bold: '', dim: '', reset: '' },
}));
vi.mock('child_process', () => ({
  spawnSync: vi.fn(() => ({ status: 0, stdout: '', stderr: '' })),
  execSync: vi.fn(() => ''),
}));
vi.mock('../../cli/lib/plugin-install.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    ensureClaude: vi.fn(() => '2.1.353'),
    installPlugins: vi.fn(() => ({ ids: ['bear-common@bear-craft'], claudeVersion: '2.1.353' })),
  };
});
vi.mock('../../cli/lib/migrate-legacy.js', () => ({ migrateLegacyInstall: vi.fn() }));

import { runUpdate } from '../../cli/lib/update.js';
import { installBmadFramework } from '../../cli/lib/bmad-framework.js';
import { runDoctor } from '../../cli/lib/doctor.js';

const write = (root, rel, text) => {
  mkdirSync(join(root, rel, '..'), { recursive: true });
  writeFileSync(join(root, rel), text);
};
const read = (root, rel) => readFileSync(join(root, rel), 'utf8');

describe('.bmad framework files (update refreshes, doctor warns)', () => {
  let target;
  let cliRoot;
  let backupRoot;
  let spy;
  const out = () => spy.mock.calls.map((c) => String(c[0])).join('\n');

  beforeEach(() => {
    target = mkdtempSync(join(tmpdir(), 'bear-craft-bmad-target-'));
    cliRoot = mkdtempSync(join(tmpdir(), 'bear-craft-bmad-cli-'));
    backupRoot = mkdtempSync(join(tmpdir(), 'bear-craft-bmad-backups-'));
    vi.stubEnv('BEAR_CRAFT_BACKUP_DIR', backupRoot);
    spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    mkdirSync(join(target, '.claude'));
    // Shipped framework files (new) + shipped project data that must never be copied.
    write(cliRoot, '.bmad/lib/gate-validator.sh', '#!/bin/bash\nNEW\n');
    write(cliRoot, '.bmad/lib/status-lock.sh', '#!/bin/bash\nLOCK\n');
    write(cliRoot, '.bmad/gates/prd-gate.yaml', 'gate: new\n');
    write(cliRoot, '.bmad/hooks/quality-gate.sh', '#!/bin/bash\nHOOK\n');
    write(cliRoot, '.bmad/README.md', 'readme new\n');
    write(cliRoot, '.bmad/hooks-config.example.json', '{"new":true}\n');
    write(cliRoot, '.bmad/sprint-status.yaml', 'shipped: sample\n');
    write(cliRoot, '.bmad/batch-queue.yaml', 'shipped: queue\n');
    write(cliRoot, '.bmad/metrics/README.md', 'shipped metrics\n');
    write(cliRoot, '.bmad/tests/gate-validator.bats', 'shipped test\n');
    // Project with the June 2026 copy and its own data.
    write(target, '.bmad/lib/gate-validator.sh', '#!/bin/bash\n((score++))\n');
    write(target, '.bmad/sprint-status.yaml', 'mine: sprint\n');
    write(target, '.bmad/workflow-status.yaml', 'mine: workflow\n');
    write(target, '.bmad/batch-queue.yaml', 'mine: queue\n');
    write(target, '.bmad/metrics/run-1.json', '{"mine":1}\n');
    write(target, '.bmad/lib/my-extra.sh', 'mine\n');
    process.exitCode = undefined;
  });

  afterEach(() => {
    for (const d of [target, cliRoot, backupRoot]) rmSync(d, { recursive: true, force: true });
    vi.unstubAllEnvs();
    spy.mockRestore();
    process.exitCode = undefined;
  });

  describe('update', () => {
    it('refreshes lib/, gates/, hooks/, README and the example config from the package', () => {
      runUpdate(target, { tech: 'react' }, cliRoot);
      expect(read(target, '.bmad/lib/gate-validator.sh')).toContain('NEW');
      expect(read(target, '.bmad/lib/status-lock.sh')).toContain('LOCK');
      expect(read(target, '.bmad/gates/prd-gate.yaml')).toBe('gate: new\n');
      expect(read(target, '.bmad/hooks/quality-gate.sh')).toContain('HOOK');
      expect(read(target, '.bmad/README.md')).toBe('readme new\n');
      expect(read(target, '.bmad/hooks-config.example.json')).toBe('{"new":true}\n');
    });

    it('never touches project data or files it does not ship', () => {
      runUpdate(target, { tech: 'react' }, cliRoot);
      expect(read(target, '.bmad/sprint-status.yaml')).toBe('mine: sprint\n');
      expect(read(target, '.bmad/workflow-status.yaml')).toBe('mine: workflow\n');
      expect(read(target, '.bmad/batch-queue.yaml')).toBe('mine: queue\n');
      expect(read(target, '.bmad/metrics/run-1.json')).toBe('{"mine":1}\n');
      expect(existsSync(join(target, '.bmad/metrics/README.md'))).toBe(false);
      expect(existsSync(join(target, '.bmad/tests'))).toBe(false);
      expect(read(target, '.bmad/lib/my-extra.sh')).toBe('mine\n');
    });

    it('backs up the files it replaces outside the project', () => {
      runUpdate(target, { tech: 'react' }, cliRoot);
      const saved = [];
      const walk = (d) =>
        readdirSync(d, { withFileTypes: true }).forEach((e) =>
          e.isDirectory() ? walk(join(d, e.name)) : saved.push(join(d, e.name))
        );
      walk(backupRoot);
      const old = saved.find((f) => f.endsWith(join('.bmad', 'lib', 'gate-validator.sh')));
      expect(old).toBeDefined();
      expect(readFileSync(old, 'utf8')).toContain('((score++))');
      expect(readdirSync(join(target, '.bmad'))).not.toContain('backup');
    });

    it('keeps the executable bit of the scripts', () => {
      chmodSync(join(cliRoot, '.bmad/lib/status-lock.sh'), 0o755);
      runUpdate(target, { tech: 'react' }, cliRoot);
      expect(statSync(join(target, '.bmad/lib/status-lock.sh')).mode & 0o111).toBe(0o111);
    });

    it('creates the framework files in a project that has no .bmad/, without any project data', () => {
      rmSync(join(target, '.bmad'), { recursive: true });
      runUpdate(target, { tech: 'react' }, cliRoot);
      expect(read(target, '.bmad/lib/gate-validator.sh')).toContain('NEW');
      expect(read(target, '.bmad/gates/prd-gate.yaml')).toBe('gate: new\n');
      expect(read(target, '.bmad/README.md')).toBe('readme new\n');
      for (const f of ['sprint-status.yaml', 'workflow-status.yaml', 'batch-queue.yaml', 'metrics', 'tests'])
        expect(existsSync(join(target, '.bmad', f))).toBe(false);
    });
  });

  describe('doctor', () => {
    const run = () =>
      runDoctor(target, { execFn: () => '2.1.353', claudeJsonPath: join(target, 'absent.json'), cliRoot });

    it('warns when .bmad/lib/*.sh differs from the shipped copy, with the fix', () => {
      run();
      expect(out()).toMatch(/\[WARN\].*\.bmad\/lib\/gate-validator\.sh.*bear-craft update/);
    });

    it('is silent when .bmad/lib matches', () => {
      for (const f of ['gate-validator.sh', 'status-lock.sh'])
        writeFileSync(join(target, '.bmad/lib', f), read(cliRoot, `.bmad/lib/${f}`));
      run();
      expect(out()).not.toMatch(/\.bmad\/lib/);
    });

    it('warns when .bmad/lib is missing, with the fix', () => {
      rmSync(join(target, '.bmad'), { recursive: true });
      run();
      expect(out()).toMatch(/\[WARN\].*\.bmad\/lib\/gate-validator\.sh.*missing.*bear-craft update/);
    });
  });

  describe('install', () => {
    it('copies the framework files into a project that has none, never project data', () => {
      rmSync(join(target, '.bmad'), { recursive: true });
      const created = installBmadFramework(target, cliRoot);
      expect(created.length).toBe(6);
      expect(read(target, '.bmad/lib/status-lock.sh')).toContain('LOCK');
      expect(read(target, '.bmad/hooks/quality-gate.sh')).toContain('HOOK');
      for (const f of ['sprint-status.yaml', 'workflow-status.yaml', 'batch-queue.yaml', 'metrics', 'tests'])
        expect(existsSync(join(target, '.bmad', f))).toBe(false);
    });

    it("does not overwrite a file that already exists (a second install keeps the project's copy)", () => {
      installBmadFramework(target, cliRoot);
      expect(read(target, '.bmad/lib/gate-validator.sh')).toContain('((score++))');
      expect(read(target, '.bmad/sprint-status.yaml')).toBe('mine: sprint\n');
      expect(read(target, '.bmad/lib/status-lock.sh')).toContain('LOCK');
    });
  });
});
