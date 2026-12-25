/**
 * Detects the .bmad/sprint-status.yaml shapes written by Bear Craft 10.1.1 (#307), for doctor and update.
 * @module cli/lib/sprint-status-check
 */

import fs from 'fs';
import path from 'path';
import * as yaml from 'js-yaml';
import { listDirs } from './fs-utils.js';
import { legacyShapeWarnings } from '../kanban/shared/sprint-status-shapes.js';

/**
 * @param {string} targetPath project root
 * @returns {string[]} one warning (with its fix) per 10.1.1 shape found; none when the file is absent or unreadable
 */
export function sprintStatusShapeWarnings(targetPath) {
  let data;
  try {
    data = yaml.load(fs.readFileSync(path.join(targetPath, '.bmad', 'sprint-status.yaml'), 'utf8'));
  } catch {
    return [];
  }
  const sprintsDir = path.join(targetPath, 'project-management', 'sprints');
  return legacyShapeWarnings(data, fs.existsSync(sprintsDir) ? listDirs(sprintsDir) : []).map(
    (w) => `.bmad/sprint-status.yaml: ${w}`
  );
}

/** Stories in `review` from which the pile-up is reported. */
export const REVIEW_PILE_THRESHOLD = 10;

const STORY_FILE_RE = /^US-.*\.md$/;

function readStatus(targetPath) {
  try {
    const data = yaml.load(fs.readFileSync(path.join(targetPath, '.bmad', 'sprint-status.yaml'), 'utf8'));
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

function hasStoryFiles(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return false;
  }
  return entries.some((e) => (e.isDirectory() ? hasStoryFiles(path.join(dir, e.name)) : STORY_FILE_RE.test(e.name)));
}

function hasArchivedStories(data) {
  return Object.values(data.archived_sprints ?? {}).some((s) => Object.keys(s?.stories ?? {}).length > 0);
}

function emptyTrackingAlert(data, stories, targetPath) {
  if (stories.length > 0 || hasArchivedStories(data)) return [];
  const pm = path.join(targetPath, 'project-management');
  const sprintsDir = path.join(pm, 'sprints');
  if (!hasStoryFiles(pm) && listDirs(sprintsDir).length === 0) return [];
  return [
    {
      level: 'warn',
      message:
        '.bmad/sprint-status.yaml is empty (no story, none archived) while project-management/ has story files (US-*.md) or sprint folders: run /bear-project:migrate (or /bear-workflow:plan --only=backlog)',
    },
  ];
}

const todayUtc = (now) => now.toISOString().slice(0, 10);

function overdueSprintAlert(data, stories, now) {
  const meta = data.metadata;
  const end = meta?.end_date instanceof Date ? meta.end_date.toISOString().slice(0, 10) : String(meta?.end_date ?? '');
  if (!end || meta.closed_date || end >= todayUtc(now)) return [];
  // null = backlog; an absent key = the active sprint
  const open = stories.filter(
    ([, s]) => (s.sprint_id === undefined ? meta.sprint_id : s.sprint_id) === meta.sprint_id && s.status !== 'done'
  );
  if (open.length === 0) return [];
  return [
    {
      level: 'warn',
      message: `sprint "${meta.sprint_id}" ended on ${end} (metadata.end_date) with ${open.length} stories not done: run /bear-workflow:review N then /bear-workflow:retro N --close, or extend end_date`,
    },
  ];
}

function blockedWithoutReasonAlert(stories) {
  const ids = stories
    .filter(([, s]) => s.status === 'blocked' && !String(s.blocked_reason ?? '').trim())
    .map(([id]) => id);
  if (ids.length === 0) return [];
  return [
    {
      level: 'warn',
      message: `${ids.length} blocked stories without blocked_reason: ${ids.join(', ')} — record why they are blocked`,
    },
  ];
}

function reviewPileAlert(stories) {
  const n = stories.filter(([, s]) => s.status === 'review').length;
  if (n < REVIEW_PILE_THRESHOLD) return [];
  return [
    {
      level: 'info',
      message: `${n} stories in review: run /bear-workflow:implement --sync, then validate them`,
    },
  ];
}

/**
 * Drift alerts on .bmad/sprint-status.yaml, for doctor: empty tracking, overdue sprint,
 * blocked without reason, review pile-up.
 * @param {string} targetPath project root
 * @param {{ now?: Date }} [opts] injectable clock
 * @returns {{ level: 'warn'|'info', message: string }[]} none when the file is absent or unreadable
 */
export function sprintDriftAlerts(targetPath, { now = new Date() } = {}) {
  const data = readStatus(targetPath);
  if (!data) return [];
  const stories = Object.entries(data.stories ?? {}).filter(([, s]) => s && typeof s === 'object');
  return [
    ...emptyTrackingAlert(data, stories, targetPath),
    ...overdueSprintAlert(data, stories, now),
    ...blockedWithoutReasonAlert(stories),
    ...reviewPileAlert(stories),
  ];
}
