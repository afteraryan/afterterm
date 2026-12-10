// The one aggregate every count in the app reads from: the rail's badges, the
// project row's pills, Home's totals and the panel's Recent/Other lists all
// call into this module rather than each doing their own tallying, so they
// can never disagree with each other about how many threads are waiting,
// working or finished.
//
// Why this exists: before Phase 7, `projectCounts` in threadView.ts and
// `homeTotals` in homeView.ts each summed a list of ThreadState by hand, and a
// later change to what counts as "needs you" (this phase adds unread to it)
// would have had to be made in both places, with no guarantee they stayed in
// step. This module holds the one definition of "waiting", "working",
// "running" and "finished", and threadView.ts and homeView.ts are now thin
// wrappers over it. Phase 8 adds the rail's tile list and the panel's
// Recent/Other split on the same foundation.
//
// Pure module, no React, no DOM: importable from plain Node so the unit tests
// can run with `node src/renderer/attention.test.ts`.
//
// Note the import cycle: this module calls threadView's threadState, and
// threadView's projectCounts calls countStates here. That is fine as long as
// both sides only use the other inside functions (call time), never at the top
// level (load time); keep it that way when adding to either file.

import type { Tab, Group } from './components/TabBar/types.ts';
import { threadState, doneWithBackground } from './threadView.ts';
import type { ThreadState } from './threadView.ts';

export interface AttentionCounts {
  waiting: number;
  working: number;
  running: number;
  finished: number;
  compacting: number;
  // Background tasks after the turn (the hook's hourglass title). The thread
  // row draws the hourglass, and the project pills give it its own hourglass
  // pill (projectCounts); the rail's badges leave it out, as before.
  background: number;
}

// "Waiting for you" everywhere in the UI means needs-you plus unread
// (design-03's phrase, stated once here): the one definition foldThreads
// (threadView.ts) also uses to decide whether a hidden row must force its
// project's fold open.
export function isWaitingState(state: ThreadState): boolean {
  return state === 'needs-you' || state === 'unread';
}

// Working counts only the plain 'working' state, not compacting or
// background, matching the play pill's existing behaviour; running counts a
// captured port with nothing else pending; finished counts done; compacting
// (Phase 8) is its own bucket, counted nowhere else (the play pill still
// counts working and running only, per design-03's Phase 7 handoff).
export function countStates(states: ThreadState[]): AttentionCounts {
  const counts: AttentionCounts = { waiting: 0, working: 0, running: 0, finished: 0, compacting: 0, background: 0 };
  for (const state of states) {
    if (isWaitingState(state)) counts.waiting++;
    else if (state === 'working') counts.working++;
    else if (state === 'running') counts.running++;
    else if (state === 'done') counts.finished++;
    else if (state === 'compacting') counts.compacting++;
    else if (state === 'background') counts.background++;
  }
  return counts;
}

// A turn that ended with background work still running counts as finished and as
// background (AFT-149), as its row shows both icons.
export function countTabs(tabs: Tab[]): AttentionCounts {
  const counts = countStates(tabs.map(threadState));
  counts.background += tabs.filter(doneWithBackground).length;
  return counts;
}

// One entry per non-archived group, keyed by group id. An archived group is
// left out entirely (it has no row anywhere counts are shown); a group with
// no tabs gets a present entry of all zeros rather than being omitted, so a
// caller does not have to special-case "not in the map" versus "zero".
export function projectAttention(groups: Group[], tabs: Tab[]): Map<string, AttentionCounts> {
  const map = new Map<string, AttentionCounts>();
  for (const group of groups) {
    if (group.archived) continue;
    map.set(group.id, countTabs(tabs.filter(t => t.groupId === group.id)));
  }
  return map;
}

// Every tab in a non-archived project, plus General (no groupId, or a groupId
// naming no group): the exact rule homeTotals in homeView.ts used before this
// module existed, kept here so Home, the rail and the project pills can never
// drift apart on what "the total" means.
export function totalAttention(groups: Group[], tabs: Tab[]): AttentionCounts {
  const archivedIds = new Set(groups.filter(g => g.archived).map(g => g.id));
  const counted = tabs.filter(t => !t.groupId || !archivedIds.has(t.groupId));
  return countTabs(counted);
}

// The rail (Phase 8) shows only projects with something pending: a thread
// waiting for you, one that finished and has not been viewed, one that is
// working, or one that is compacting (Aryan, 2026-09-19: a compacting chat gets
// its own rail badge, so its project must be on the rail to show it, even with
// nothing else pending). Working joined on 2026-09-29 (Aryan): the tile already
// drew a working count, so a project whose only thread was working had no tile
// until another thread finished, and then showed the working count after all.
// Every badge the tile draws now also puts the project on the rail. Background
// and running (a server) still do not. Caller order (the panel's own group
// order) is kept rather than re-sorted, since the rail is a subset of that same
// list, not a ranking of its own.
export function railProjects(groups: Group[], tabs: Tab[]): Group[] {
  const counts = projectAttention(groups, tabs);
  return groups.filter(g => {
    if (g.archived) return false;
    const c = counts.get(g.id);
    return !!c && (c.waiting > 0 || c.finished > 0 || c.working > 0 || c.compacting > 0);
  });
}

// A project counts as "recent" for three days after its last activity, or for
// as long as it still has an awake thread, whichever is longer: a running
// server or an open chat should never fall out of the panel just because the
// clock passed the window. This decides which projects are in Recent, never
// their order.
export const RECENT_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

// Whether a project belongs in the panel's Recent list: unpinned, not archived,
// and either used in the last three days or holding an awake thread. An
// archived project is never recent, however new its activity: archiving puts it
// in Other projects until it is used again (which clears `archived`).
export function isRecentProject(group: Group, tabs: Tab[], now: number): boolean {
  if (group.pinned || group.archived) return false;
  if (now - group.lastActiveAt <= RECENT_WINDOW_MS) return true;
  return tabs.some(t => t.groupId === group.id && !t.asleep);
}

// The panel's Recent and Other lists (Phase 8). Neither is sorted (Aryan,
// 2026-11-01: nothing in the panel moves because it was used): both keep the
// caller's order, which is the saved project order (the `groups` array). Where
// a project sits in that order is set by the moments that place it: entering
// Recent puts it at the top (enteringRecent and moveGroupsToTop below), a drag
// puts it where it was dropped (placeProject in panelView.ts), archiving puts
// it at the top of Other. Pinned projects are in neither list (they have their
// own section above Recent); archived projects are in Other with the projects
// that went quiet.
// `hold` keeps the named projects in Recent whatever the rule says: Archive puts
// a project's threads to sleep one by one before the project folds away, and the
// last one going to sleep must not drop it into Other before that fold.
export function panelLists(
  groups: Group[],
  tabs: Tab[],
  now: number,
  hold?: ReadonlySet<string>,
): { recent: Group[]; other: Group[] } {
  const recent: Group[] = [];
  const other: Group[] = [];
  for (const g of groups) {
    if (g.pinned) continue;
    if (isRecentProject(g, tabs, now) || (hold?.has(g.id) && !g.archived)) recent.push(g);
    else other.push(g);
  }
  return { recent, other };
}

// The ids of the projects that have just come into Recent: in Recent after a
// change and in neither Recent nor Pinned before it. Both sides are read at the
// same `now`, so a project that left the three-day window while the app was
// idle counts as out before the change that brings it back. A project moving
// from Pinned to Recent is not entering: it was dropped in a place of its own
// (or unpinned through the menu, which places it itself). Order: as in `after`.
export function enteringRecent(
  before: { groups: Group[]; tabs: Tab[] },
  after: { groups: Group[]; tabs: Tab[] },
  now: number,
): string[] {
  const was = new Set<string>();
  for (const g of before.groups) {
    if (g.pinned && !g.archived) was.add(g.id);
    else if (isRecentProject(g, before.tabs, now)) was.add(g.id);
  }
  return after.groups
    .filter(g => !was.has(g.id) && isRecentProject(g, after.tabs, now))
    .map(g => g.id);
}

// Moves the given projects to the front of the saved order, keeping their own
// relative order and everyone else's. The front of the array is the top of
// Recent and the top of Other at once (each list keeps array order), and it
// never changes Pinned's order among the pinned projects it does not touch.
// Returns the same array when nothing would move.
export function moveGroupsToTop(groups: Group[], ids: string[]): Group[] {
  if (ids.length === 0) return groups;
  const set = new Set(ids);
  const moved = groups.filter(g => set.has(g.id));
  if (moved.length === 0) return groups;
  const rest = groups.filter(g => !set.has(g.id));
  const next = [...moved, ...rest];
  return next.every((g, i) => g === groups[i]) ? groups : next;
}

// Decision 1's tile-click rule (also usable wherever "open the thread that
// most needs looking at" is needed): the first thread waiting for you, else
// the first finished thread, else the most recently active awake thread, else
// null when the list is empty or every thread is asleep with nothing pending.
// `tabs` is taken in caller order for the first two passes (the order the
// panel already shows them in); the fallback pass instead picks the highest
// lastActiveAt regardless of position.
// Opening a project from Home (a card or a row) or bringing it in from the
// docked Other projects row lands on the thread you last worked in, asleep or
// awake: the highest lastActiveAt, the earlier one in tab order on a tie, null
// when the project has no threads (the caller then opens a new one). Aryan,
// 2026-09-19: "the last working thread in that project", replacing the first
// thread in tab order. Distinct from firstThreadToOpen, the rail tile's rule,
// which prefers whatever is waiting for you.
export function lastWorkedThread(tabs: Tab[]): Tab | null {
  if (tabs.length === 0) return null;
  return tabs.reduce((latest, t) => (t.lastActiveAt > latest.lastActiveAt ? t : latest));
}

export function firstThreadToOpen(tabs: Tab[]): Tab | null {
  const waiting = tabs.find(t => {
    const s = threadState(t);
    return s === 'needs-you' || s === 'unread';
  });
  if (waiting) return waiting;

  const finished = tabs.find(t => threadState(t) === 'done');
  if (finished) return finished;

  const awake = tabs.filter(t => !t.asleep);
  if (awake.length === 0) return null;
  return awake.reduce((latest, t) => (t.lastActiveAt > latest.lastActiveAt ? t : latest));
}
