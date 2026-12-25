import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { sprintDriftAlerts, REVIEW_PILE_THRESHOLD } from '../../cli/lib/sprint-status-check.js';
import { runDoctor } from '../../cli/lib/doctor.js';

const NOW = new Date('2026-07-15T12:00:00Z');

const story = (status, extra = '') => `    title: "t"\n    status: "${status}"\n${extra}`;

function project(dir, { metadata = '', stories = '  {}', extra = '', files = [] } = {}) {
  mkdirSync(join(dir, '.bmad'), { recursive: true });
  const meta =
    metadata ||
    `metadata:\n  sprint_id: "sprint-1-x"\n  name: "S1"\n  start_date: "2026-07-01"\n  end_date: "2026-07-31"\n`;
  writeFileSync(join(dir, '.bmad', 'sprint-status.yaml'), `version: "1.0"\n${meta}${extra}stories:\n${stories}\n`);
  for (const f of files) {
    mkdirSync(join(dir, f, '..'), { recursive: true });
    writeFileSync(join(dir, f), '# story');
  }
}

describe('sprintDriftAlerts', () => {
  let dir;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'bear-craft-drift-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const alerts = () => sprintDriftAlerts(dir, { now: NOW });

  it('returns nothing when the file is absent or unreadable', () => {
    expect(alerts()).toEqual([]);
    mkdirSync(join(dir, '.bmad'));
    writeFileSync(join(dir, '.bmad', 'sprint-status.yaml'), ': : [');
    expect(alerts()).toEqual([]);
  });

  describe('empty tracking', () => {
    it('warns when stories are empty while US-*.md files exist', () => {
      project(dir, { files: ['project-management/backlog/US-001.md'] });
      const [a] = alerts();
      expect(a.level).toBe('warn');
      expect(a.message).toMatch(/empty.*US-\*\.md.*\/bear-project:migrate.*\/bear-workflow:plan --only=backlog/s);
    });

    it('warns when a sprint folder exists', () => {
      project(dir, { files: ['project-management/sprints/sprint-1-x/sprint-goal.md'] });
      expect(alerts().some((a) => /empty/.test(a.message))).toBe(true);
    });

    it('is silent without story files or sprint folders', () => {
      project(dir);
      expect(alerts()).toEqual([]);
    });

    it('is silent when stories exist', () => {
      project(dir, { stories: `  US-001:\n${story('backlog')}`, files: ['project-management/backlog/US-001.md'] });
      expect(alerts()).toEqual([]);
    });

    it('is silent when only archived stories exist', () => {
      project(dir, {
        extra: 'archived_sprints:\n  sprint-0:\n    stories:\n      US-000: { status: "done", points: 3 }\n',
        files: ['project-management/backlog/US-001.md'],
      });
      expect(alerts()).toEqual([]);
    });
  });

  describe('overdue sprint', () => {
    const overdue = {
      metadata:
        'metadata:\n  sprint_id: "sprint-1-x"\n  name: "S1"\n  start_date: "2026-06-01"\n  end_date: "2026-06-14"\n',
    };

    it('warns with the count of unfinished stories of the sprint', () => {
      project(dir, {
        ...overdue,
        stories: `  US-001:\n${story('done')}  US-002:\n${story('in-progress')}  US-003:\n${story('review')}  US-004:\n${story('backlog', '    sprint_id: null\n')}`,
      });
      const a = alerts().find((x) => /ended/.test(x.message));
      expect(a.level).toBe('warn');
      expect(a.message).toMatch(/2 \d*\s*stor.*not done|2 stories/);
      expect(a.message).toMatch(/2026-06-14/);
      expect(a.message).toMatch(/\/bear-workflow:review N.*\/bear-workflow:retro N --close.*end_date/s);
    });

    it('is silent when every story is done', () => {
      project(dir, { ...overdue, stories: `  US-001:\n${story('done')}` });
      expect(alerts()).toEqual([]);
    });

    it('is silent when the sprint is closed', () => {
      project(dir, {
        metadata: `${overdue.metadata}  closed_date: "2026-06-15"\n`,
        stories: `  US-001:\n${story('in-progress')}`,
      });
      expect(alerts()).toEqual([]);
    });

    it('is silent when end_date is today or later (injected clock)', () => {
      project(dir, { ...overdue, stories: `  US-001:\n${story('in-progress')}` });
      expect(sprintDriftAlerts(dir, { now: new Date('2026-06-14T23:00:00Z') })).toEqual([]);
      expect(sprintDriftAlerts(dir, { now: new Date('2026-06-15T00:00:00Z') })).toHaveLength(1);
    });
  });

  describe('blocked without reason', () => {
    it('lists the IDs of blocked stories with an empty or missing reason', () => {
      project(dir, {
        stories: [
          `  US-001:\n${story('blocked')}`,
          `  US-002:\n${story('blocked', '    blocked_reason: "  "\n')}`,
          `  US-003:\n${story('blocked', '    blocked_reason: "waiting API"\n')}`,
        ].join(''),
      });
      const a = alerts().find((x) => /blocked/.test(x.message));
      expect(a.level).toBe('warn');
      expect(a.message).toContain('US-001');
      expect(a.message).toContain('US-002');
      expect(a.message).not.toContain('US-003');
    });
  });

  describe('review pile-up', () => {
    const many = (n) =>
      Array.from({ length: n }, (_, i) => `  US-${String(i + 1).padStart(3, '0')}:\n${story('review')}`).join('');

    it(`is an info at ${REVIEW_PILE_THRESHOLD} stories in review`, () => {
      project(dir, { stories: many(REVIEW_PILE_THRESHOLD) });
      const a = alerts().find((x) => /review/.test(x.message));
      expect(a.level).toBe('info');
      expect(a.message).toMatch(/10 stories.*\/bear-workflow:implement --sync/s);
    });

    it('is silent below the threshold', () => {
      project(dir, { stories: many(REVIEW_PILE_THRESHOLD - 1) });
      expect(alerts()).toEqual([]);
    });
  });
});

describe('runDoctor — sprint drift alerts', () => {
  let dir;
  let spy;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'bear-craft-doctor-drift-'));
    spy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    spy.mockRestore();
    process.exitCode = undefined;
  });

  it('prints WARN and INFO lines, using the injected clock', () => {
    const stories = Array.from({ length: 10 }, (_, i) => `  US-${i + 1}:\n${story('review')}`).join('');
    project(dir, {
      metadata: 'metadata:\n  sprint_id: "s"\n  name: "S"\n  start_date: "2026-06-01"\n  end_date: "2026-06-14"\n',
      stories,
    });
    runDoctor(dir, { execFn: () => null, claudeJsonPath: join(dir, 'absent.json'), now: NOW });
    const out = spy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(out).toMatch(/\[WARN\].*ended/);
    expect(out).toMatch(/\[INFO\].*review/);
  });
});
