// Unit tests for threadView (kind, state, labels, fold, counts, sections, toast
// wording). Run directly on Node 24+ (strips types):
//   node src/renderer/threadView.test.ts
// Exits 0 if all pass, 1 on any failure.

import {
  threadFolder, threadFolderTarget, insertNewThread, placeThread, projectLookChanges, applyProjectLook, threadKind, threadState, stateLabel, stateBreathes, displayTitle,
  threadName, automaticThreadName, nextCustomName, modelLabel, kindWord, runningLabel, statusText, chipText, localhostUrl, openLocalhostLabel,
  needsCloseConfirm, closeConfirmText, needsSleepConfirm, sleepConfirmText,
  foldThreads, projectCounts, pillCounts, doneWithBackground, toastMessage,
  initialScreen, nextActiveTabAfterArchive,
} from './threadView.ts';
import { countStates } from './attention.ts';
import type { ThreadState } from './threadView.ts';
import { wakePlan } from './sleepWake.ts';
import type { Tab, Group, TabNotification } from './components/TabBar/types.ts';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { console.log(`  PASS  ${name}`); pass++; }
  else { console.log(`  FAIL  ${name}${detail ? '  (' + detail + ')' : ''}`); fail++; }
}
const show = (v: unknown) => JSON.stringify(v);

// Fixture builders, same shape and casting style as sidebarWalk.test.ts.
function tab(id: string, extra: Partial<Tab> = {}): Tab {
  return { id, title: id, lastActiveAt: 0, asleep: false, ...extra } as Tab;
}
function group(id: string, extra: Partial<Group> = {}): Group {
  return {
    id, label: id, color: 'teal', collapsed: false,
    pinned: false, archived: false, lastActiveAt: 0, ...extra,
  } as Group;
}

console.log('\nthreadView: threadFolder\n');
{
  check('a chat with claudeCwd opens its Claude folder, not the shell cwd',
    threadFolder({ cwd: 'D:\\repo', claudeCwd: 'D:\\repo\\.claude\\worktrees\\phase-9' }) === 'D:\\repo\\.claude\\worktrees\\phase-9');
  check('a shell with only a cwd opens that cwd', threadFolder({ cwd: 'D:\\repo' }) === 'D:\\repo');
  check('no folder at all is undefined', threadFolder({}) === undefined);
}

console.log('\nthreadView: threadFolderTarget\n');
{
  const wt = 'D:\\repo\\.claude\\worktrees\\fix-login';
  const t = threadFolderTarget({ cwd: 'D:\\repo', claudeCwd: wt }, { [wt]: true, 'D:\\repo': true });
  check('a worktree chat targets the worktree, not the project root',
    t?.folder === wt && t.missing === false, show(t));
  const root = threadFolderTarget({ cwd: 'D:\\repo', claudeCwd: 'D:\\repo' }, {});
  check('a chat in the project root targets the root', root?.folder === 'D:\\repo', show(root));
  const shell = threadFolderTarget({ cwd: 'C:\\Users\\me\\src' }, {});
  check('a shell targets its own cwd', shell?.folder === 'C:\\Users\\me\\src', show(shell));
  check('a folder not checked yet is not missing',
    threadFolderTarget({ cwd: 'D:\\repo' }, {})?.missing === false);
  check('a folder main checked and found gone is missing',
    threadFolderTarget({ claudeCwd: wt }, { [wt]: false })?.missing === true);
  check('the worktree being gone disables it even when the project root exists',
    threadFolderTarget({ cwd: 'D:\\repo', claudeCwd: wt }, { [wt]: false, 'D:\\repo': true })?.missing === true);
  check('a thread with no folder has no target', threadFolderTarget({}, { 'D:\\repo': true }) === undefined);
}

console.log('\nthreadView: threadFolderTarget opens the top of the git working tree (AFT-45)\n');
{
  const wt = 'D:\\repo\\.claude\\worktrees\\phase-6-firebase';
  const sub = wt + '\\apps\\web';
  const sess = { cwd: 'D:\\repo', claudeCwd: sub };
  const inSub = threadFolderTarget(sess, { [sub]: true }, wt);
  check('a worktree chat whose session moved into a subfolder opens the worktree top',
    inSub?.folder === wt && inSub.missing === false, show(inSub));
  const atTop = threadFolderTarget({ cwd: 'D:\\repo', claudeCwd: wt }, { [wt]: true }, wt);
  check('a chat at the worktree top opens the worktree top', atTop?.folder === wt && atTop.missing === false, show(atTop));
  const repoSub = threadFolderTarget({ cwd: 'D:\\repo\\src\\renderer', claudeCwd: 'D:\\repo\\src\\renderer' }, {}, 'D:\\repo');
  check('a plain repo chat in a subfolder opens the repo top', repoSub?.folder === 'D:\\repo', show(repoSub));
  const shellSub = threadFolderTarget({ cwd: 'D:\\repo\\docs' }, {}, 'D:\\repo');
  check('a shell in a subfolder of a repo opens the repo top', shellSub?.folder === 'D:\\repo', show(shellSub));
  const noGit = threadFolderTarget({ cwd: 'C:\\Users\\me\\notes' }, {}, null);
  check('a shell in no git tree opens its own folder', noGit?.folder === 'C:\\Users\\me\\notes', show(noGit));
  check('a top that is undefined opens the thread folder (nothing read yet)',
    threadFolderTarget(sess, {}, undefined)?.folder === sub);
  check('a thread with no folder has no target even with a top', threadFolderTarget({}, {}, 'D:\\repo') === undefined);

  // A top read for an earlier folder must not carry the thread somewhere else.
  const elsewhere = threadFolderTarget({ cwd: 'C:\\Users\\me\\notes' }, {}, 'D:\\repo');
  check('a top the folder is not inside is ignored (a cd since the git read)',
    elsewhere?.folder === 'C:\\Users\\me\\notes', show(elsewhere));
  const sibling = threadFolderTarget({ cwd: 'D:\\repo-two\\src' }, {}, 'D:\\repo');
  check('a folder that only starts with the same letters is not inside the top',
    sibling?.folder === 'D:\\repo-two\\src', show(sibling));
  const caseless = threadFolderTarget({ cwd: 'd:\\Repo\\SRC' }, {}, 'D:\\repo');
  check('the top matches whatever the letter case', caseless?.folder === 'D:\\repo', show(caseless));
  const slashes = threadFolderTarget({ claudeCwd: 'D:/repo/src' }, {}, 'D:\\repo');
  check('forward slashes in the folder still count as inside the top', slashes?.folder === 'D:\\repo', show(slashes));

  // A deleted worktree must stay missing, not fall back to the repo that held it.
  const gone = threadFolderTarget({ cwd: 'D:\\repo', claudeCwd: sub }, { [sub]: false }, 'D:\\repo');
  check('a thread folder main found gone stays missing and keeps its own folder',
    gone?.folder === sub && gone.missing === true, show(gone));
}

console.log('\nthreadView: threadFolderTarget never opens a folder above the project');
{
  const mono = 'D:\\mono';
  const pkg = 'D:\\mono\\packages\\app';
  const nested = pkg + '\\src\\ui';
  const above = threadFolderTarget({ cwd: nested }, {}, mono, pkg);
  check('a top above the project folder gives the project folder (a package in a monorepo)',
    above?.folder === pkg && above.missing === false, show(above));
  const home = threadFolderTarget({ claudeCwd: 'C:\\Users\\me\\src\\app\\lib' }, {}, 'C:\\Users\\me', 'C:\\Users\\me\\src\\app');
  check('a home folder that is itself a repository never becomes the target', home?.folder === 'C:\\Users\\me\\src\\app', show(home));
  const equal = threadFolderTarget({ cwd: pkg + '\\src' }, {}, pkg, pkg);
  check('a top equal to the project folder gives that folder', equal?.folder === pkg, show(equal));
  const wt = pkg + '\\.claude\\worktrees\\fix';
  const below = threadFolderTarget({ claudeCwd: wt + '\\apps' }, {}, wt, pkg);
  check('a worktree under the project folder is below it, so the worktree top wins', below?.folder === wt, show(below));
  const noProject = threadFolderTarget({ cwd: nested }, {}, mono, undefined);
  check('a thread with no project (General) gets the git top', noProject?.folder === mono, show(noProject));
  const nullProject = threadFolderTarget({ cwd: nested }, {}, mono, null);
  check('a null project folder is the same as none', nullProject?.folder === mono, show(nullProject));
  const outside = threadFolderTarget({ cwd: 'D:\\mono\\other\\src' }, {}, mono, pkg);
  check('a thread in the same repo but outside the project keeps its own folder, not the project',
    outside?.folder === 'D:\\mono\\other\\src', show(outside));
  const elsewhere = threadFolderTarget({ cwd: 'E:\\other\\lib' }, {}, 'E:\\other', pkg);
  check('a top unrelated to the project folder is used', elsewhere?.folder === 'E:\\other', show(elsewhere));
  const caseless = threadFolderTarget({ cwd: 'd:\\MONO\\Packages\\App\\src' }, {}, 'D:\\mono', pkg);
  check('the project comparison ignores letter case', caseless?.folder === pkg, show(caseless));
  const missing = threadFolderTarget({ cwd: nested }, { [nested]: false }, mono, pkg);
  check('a missing thread folder stays missing whatever the project',
    missing?.folder === nested && missing.missing === true, show(missing));
}

console.log('\nthreadView: insertNewThread\n');
{
  const ids = (ts: Tab[]) => ts.map(t => t.id).join(',');
  const list = [
    tab('g1', { groupId: 'a' }), tab('a1', { groupId: 'a' }), tab('a2', { groupId: 'a' }),
    tab('b1', { groupId: 'b' }), tab('free'),
  ];
  const inA = insertNewThread(list, tab('new', { groupId: 'a' }));
  check('a new thread goes before its project\'s first thread', ids(inA) === 'new,g1,a1,a2,b1,free', ids(inA));
  const inB = insertNewThread(list, tab('new', { groupId: 'b' }));
  check('in a later project it goes first in that project, not first overall',
    ids(inB) === 'g1,a1,a2,new,b1,free', ids(inB));
  const inEmpty = insertNewThread(list, tab('new', { groupId: 'c' }));
  check('a project with no threads yet gets it at the end', ids(inEmpty) === 'g1,a1,a2,b1,free,new', ids(inEmpty));
  const general = insertNewThread(list, tab('new'));
  check('a thread with no project (General) goes at the end as before', ids(general) === 'g1,a1,a2,b1,free,new', ids(general));
  check('the input list is not changed', ids(list) === 'g1,a1,a2,b1,free');
  const twice = insertNewThread(inA, tab('newer', { groupId: 'a' }));
  check('the newest of two new threads is first', ids(twice) === 'newer,new,g1,a1,a2,b1,free', ids(twice));
}

console.log('\nthreadView: projectLookChanges and applyProjectLook\n');
{
  const a = group('a', { label: 'Spotify taskbar', color: 'teal' });
  const b = group('b', { label: 'afterterm', color: 'blue' });
  check('nothing changed gives no updates', projectLookChanges([a, b], [a, b]).length === 0);
  check('a pin or an activity stamp is not a look change',
    projectLookChanges([a], [{ ...a, pinned: true, lastActiveAt: 99 }]).length === 0);
  const recolored = projectLookChanges([a, b], [{ ...a, color: 'pink' }, b]);
  check('a colour change is reported for that project only',
    recolored.length === 1 && recolored[0].projectId === 'a' && recolored[0].color === 'pink', show(recolored));
  const reIconed = projectLookChanges([a], [{ ...a, icon: 'music' } as Group]);
  check('an icon change is reported', reIconed.length === 1 && reIconed[0].icon === 'music', show(reIconed));
  const renamed = projectLookChanges([a], [{ ...a, label: 'Spotify bar' }]);
  check('a rename is reported', renamed.length === 1 && renamed[0].label === 'Spotify bar', show(renamed));
  check('a project new in the list is not a change', projectLookChanges([a], [a, b]).length === 0);
  check('a project removed from the list is not a change', projectLookChanges([a, b], [a]).length === 0);

  const toasts = [
    { id: 't1', projectId: 'a', secondaryLabel: 'Spotify taskbar', projectColor: '#0f0', projectIcon: 'folder' },
    { id: 't2', projectId: 'b', secondaryLabel: 'afterterm', projectColor: '#00f', projectIcon: undefined },
    { id: 't3', secondaryLabel: undefined, projectColor: undefined, projectIcon: undefined },
  ];
  const look = { projectId: 'a', label: 'Spotify bar', color: '#f0f', icon: 'music' };
  const after = applyProjectLook(toasts, look);
  check('the project\'s toast takes the new name, colour and icon',
    after[0].secondaryLabel === 'Spotify bar' && after[0].projectColor === '#f0f' && after[0].projectIcon === 'music', show(after[0]));
  check('another project\'s toast is untouched', after[1] === toasts[1]);
  check('a General toast is untouched', after[2] === toasts[2]);
  check('no matching toast returns the same array', applyProjectLook(toasts, { ...look, projectId: 'zzz' }) === toasts);
}

console.log('\nthreadView: threadKind\n');
{
  check('a tab with a claude session id is a chat',
    threadKind({ claudeSessionId: '3d71b0f2-26cb-4ad3-8371-6504ab2e37e2' }) === 'chat');
  check('a tab with no claude session id is a shell', threadKind({}) === 'shell');
  check('an empty-string session id is a shell, not a chat', threadKind({ claudeSessionId: '' }) === 'shell');
}

console.log('\nthreadView: threadState\n');
{
  check('asleep wins over a pending notification',
    threadState({ asleep: true, notification: 'attention' }) === 'asleep');
  check('asleep with no notification is still asleep', threadState({ asleep: true }) === 'asleep');
  check('attention maps to needs-you', threadState({ asleep: false, notification: 'attention' }) === 'needs-you');
  check('working maps to working', threadState({ asleep: false, notification: 'working' }) === 'working');
  check('done maps to done', threadState({ asleep: false, notification: 'done' }) === 'done');
  check('compacting maps to compacting', threadState({ asleep: false, notification: 'compacting' }) === 'compacting');
  check('background maps to background', threadState({ asleep: false, notification: 'background' }) === 'background');
  check('no notification maps to quiet', threadState({ asleep: false }) === 'quiet');
  check('a captured port with no notification is running', threadState({ asleep: false, port: 5173 }) === 'running');
  check('asleep beats a captured port', threadState({ asleep: true, port: 5173 }) === 'asleep');
  check('attention beats a captured port', threadState({ asleep: false, notification: 'attention', port: 5173 }) === 'needs-you');
  check('working beats a captured port', threadState({ asleep: false, notification: 'working', port: 5173 }) === 'working');
  check('done beats a captured port', threadState({ asleep: false, notification: 'done', port: 5173 }) === 'done');
  check('compacting beats a captured port', threadState({ asleep: false, notification: 'compacting', port: 5173 }) === 'compacting');
  check('background beats a captured port', threadState({ asleep: false, notification: 'background', port: 5173 }) === 'background');
  check('no port and no notification is quiet', threadState({ asleep: false, port: undefined }) === 'quiet');

  console.log('\nthreadView: threadState, unread precedence (Phase 7)\n');
  check('unread wins over asleep', threadState({ asleep: true, unread: true }) === 'unread');
  check('unread wins over a pending attention notification',
    threadState({ asleep: false, notification: 'attention', unread: true }) === 'unread');
  check('unread wins over working', threadState({ asleep: false, notification: 'working', unread: true }) === 'unread');
  check('unread wins over done', threadState({ asleep: false, notification: 'done', unread: true }) === 'unread');
  check('unread wins over a captured port', threadState({ asleep: false, port: 5173, unread: true }) === 'unread');
  check('unread wins over asleep with a captured port too',
    threadState({ asleep: true, port: 5173, unread: true }) === 'unread');
  check('unread false is the same as absent: falls through to the ordinary rules',
    threadState({ asleep: false, unread: false }) === 'quiet');
  check('no unread field at all falls through to the ordinary rules',
    threadState({ asleep: true }) === 'asleep');
}

console.log('\nthreadView: chipText (the header chip, design-06)\n');
{
  check('working: the spinner alone, Working on hover', JSON.stringify(chipText('working')) === JSON.stringify({ text: '', tip: 'Working' }));
  check('running server: the port alone, Running on hover', JSON.stringify(chipText('running', 5173)) === JSON.stringify({ text: ':5173', tip: 'Running' }));
  check('needs you keeps its words', chipText('needs-you').text === 'Needs you');
  check('done keeps its word', chipText('done').text === 'Done');
  check('running with no port falls back to the word', chipText('running').text === 'Running');
}

console.log('\nthreadView: stateLabel\n');
{
  check('unread label', stateLabel('unread') === 'Unread');
  check('needs-you label', stateLabel('needs-you') === 'Needs you');
  check('working label', stateLabel('working') === 'Working');
  check('running label', stateLabel('running') === 'Running');
  check('done label', stateLabel('done') === 'Done');
  check('asleep label', stateLabel('asleep') === 'Asleep');
  check('compacting label', stateLabel('compacting') === 'Compacting');
  check('background label', stateLabel('background') === 'Background tasks');
  check('quiet label is empty (chip hidden)', stateLabel('quiet') === '');
}

console.log('\nthreadView: stateBreathes\n');
{
  const all: ThreadState[] = ['unread', 'needs-you', 'working', 'running', 'done', 'quiet', 'asleep', 'compacting', 'background'];
  check('needs-you breathes', stateBreathes('needs-you') === true);
  check('unread breathes', stateBreathes('unread') === true);
  check('done breathes', stateBreathes('done') === true);
  check('exactly unread, needs-you and done breathe, nothing else',
    all.filter(stateBreathes).sort().join(',') === ['done', 'needs-you', 'unread'].sort().join(','),
    show(all.filter(stateBreathes)));
}

console.log('\nthreadView: displayTitle\n');
{
  check('strips done glyph', displayTitle('\u2705 project - done') === 'project - done');
  check('strips attention glyph', displayTitle('\u26A0 project - needs permission') === 'project - needs permission');
  check('strips background glyph', displayTitle('\u23F3 project - bg (2 running)') === 'project - bg (2 running)');
  check('strips compacting glyph', displayTitle('\u2699 project - compacting') === 'project - compacting');
  check('strips working glyph', displayTitle('\u25B6 project - working') === 'project - working');
  check('strips the restorable marker glyph', displayTitle('\u2733 Fix the spinner') === 'Fix the spinner');
  check('strips a braille spinner glyph', displayTitle('\u2820 Loading') === 'Loading');
  check('strips a Claude busy-cycle glyph (\\u25D0)', displayTitle('\u25D0 Afterterm Phase 3 thread identity orchestration') === 'Afterterm Phase 3 thread identity orchestration');
  check('strips an older Claude busy-cycle glyph (\\u2722)', displayTitle('\u2722 Fix the spinner') === 'Fix the spinner');
  check('a plain path is untouched', displayTitle('C:\\') === 'C:\\');
  check('a title with no glyph is untouched', displayTitle('Terminal') === 'Terminal');
  check('empty title falls back to Terminal', displayTitle('') === 'Terminal');
  check('a glyph with nothing after it falls back to Terminal', displayTitle('\u25B6') === 'Terminal');
}

console.log('\nthreadView: a name given with Rename\n');
{
  const CHAT = '3d71b0f2-26cb-4ad3-8371-6504ab2e37e2';
  const chat = { title: 'cmd.exe', claudeSessionId: CHAT, claudeTitle: 'Fix the spinner' };
  const server = { title: 'cmd.exe', port: 5173, lastCommand: 'npm start' };

  check('it wins over a chat\'s claudeTitle', threadName({ ...chat, customName: 'Spinner' }) === 'Spinner');
  check('it wins over a server\'s last command', threadName({ ...server, customName: 'Site' }) === 'Site');
  check('it wins over a shell\'s live title', threadName({ title: 'cmd.exe', customName: 'Logs' }) === 'Logs');
  check('automaticThreadName ignores it', automaticThreadName({ ...chat, customName: 'Spinner' }) === 'Fix the spinner');

  check('nextCustomName trims the text', nextCustomName(chat, '  Spinner  ') === 'Spinner');
  check('an empty text removes the name', nextCustomName({ ...chat, customName: 'Spinner' }, '') === undefined);
  check('blank text removes the name', nextCustomName({ ...chat, customName: 'Spinner' }, '   ') === undefined);
  check('saving the automatic name unchanged sets nothing', nextCustomName(chat, 'Fix the spinner') === undefined);
  check('typing the automatic name over a given name removes it',
    nextCustomName({ ...chat, customName: 'Spinner' }, 'Fix the spinner') === undefined);
  check('a new name replaces the old one', nextCustomName({ ...chat, customName: 'Spinner' }, 'Other') === 'Other');
}

console.log('\nthreadView: threadName\n');
{
  const CHAT = '3d71b0f2-26cb-4ad3-8371-6504ab2e37e2';

  check('a chat with a captured claudeTitle uses it, ignoring the raw title',
    threadName({ title: 'cmd.exe', claudeSessionId: CHAT, claudeTitle: 'Fix the spinner' }) === 'Fix the spinner');

  check('claudeTitle wins even while the raw title carries a hook state (not clobbered by "working")',
    threadName({ title: '\u25B6 afterterm - working', claudeSessionId: CHAT, claudeTitle: 'Fix the spinner' }) === 'Fix the spinner');

  check('a chat with no claudeTitle but a Claude summary glyph on the raw title uses that summary',
    threadName({ title: '\u2733 Fix the spinner', claudeSessionId: CHAT }) === 'Fix the spinner');

  check('a chat with no claudeTitle, no summary glyph, but a firstPrompt falls back to it',
    threadName({ title: 'cmd.exe', claudeSessionId: CHAT, firstPrompt: 'help me fix the spinner bug' }) === 'help me fix the spinner bug');

  check('restored chat: shell reasserted a plain "cmd.exe" title, no claudeTitle yet, falls back to firstPrompt',
    threadName({ title: 'cmd.exe', claudeSessionId: CHAT, claudeTitle: undefined, firstPrompt: 'help me fix the spinner bug' }) === 'help me fix the spinner bug');

  check('a chat with nothing captured at all falls back to displayTitle of the raw title',
    threadName({ title: 'cmd.exe', claudeSessionId: CHAT }) === 'cmd.exe');

  check('a chat with nothing captured and a hook state title shows the stripped state text as a last resort',
    threadName({ title: '\u25B6 afterterm - working', claudeSessionId: CHAT }) === 'afterterm - working');

  check('empty-string claudeTitle is treated as not captured, falls through to the summary glyph',
    threadName({ title: '\u2733 Fix the spinner', claudeSessionId: CHAT, claudeTitle: '' }) === 'Fix the spinner');

  check('a shell tab always uses displayTitle, ignoring firstPrompt even when present',
    threadName({ title: 'afterterm', claudeSessionId: undefined, firstPrompt: 'this should be ignored' }) === 'afterterm');

  check('a shell tab with a hook-style title (should not normally happen) still just strips the glyph',
    threadName({ title: '\u2705 afterterm - done', claudeSessionId: undefined }) === 'afterterm - done');

  check('a shell with a port and a command is named by the command, not the live title',
    threadName({ title: 'npm start', claudeSessionId: undefined, port: 48766, lastCommand: 'npm start' }) === 'npm start');

  check('a shell with a port and a command is named by the command even when the live title differs',
    threadName({ title: 'cmd.exe - node server.js', claudeSessionId: undefined, port: 48766, lastCommand: 'node server.js 48766' }) === 'node server.js 48766');

  check('asleep makes no difference: the port persists through sleep and still names the thread by the command',
    threadName({ title: 'cmd.exe', claudeSessionId: undefined, port: 48766, lastCommand: 'npm start' }) === 'npm start');

  check('a shell with a port but no command keeps the live title',
    threadName({ title: 'cmd.exe', claudeSessionId: undefined, port: 48766 }) === 'cmd.exe');

  check('a shell with a command but no port keeps the live title',
    threadName({ title: 'cmd.exe', claudeSessionId: undefined, lastCommand: 'npm start' }) === 'cmd.exe');

  check('a chat with a port and a command keeps its Claude name, not the command',
    threadName({ title: 'cmd.exe', claudeSessionId: CHAT, claudeTitle: 'Fix the spinner', port: 48766, lastCommand: 'npm start' }) === 'Fix the spinner');

  check('a whitespace-only command falls back to the live title',
    threadName({ title: 'cmd.exe', claudeSessionId: undefined, port: 48766, lastCommand: '   ' }) === 'cmd.exe');
}

console.log('\nthreadView: modelLabel\n');
{
  check('undefined model is null', modelLabel(undefined) === null);
  check('empty string model is null', modelLabel('') === null);
  check('claude-opus-5 is "Opus 5"', modelLabel('claude-opus-5') === 'Opus 5');
  check('claude-opus-5[1m] is "Opus 5 \u00b7 1M"', modelLabel('claude-opus-5[1m]') === 'Opus 5 \u00b7 1M');
  check('claude-fable-5-1 is "Fable 5.1"', modelLabel('claude-fable-5-1') === 'Fable 5.1');
}

console.log('\nthreadView: kindWord\n');
{
  const CHAT = '3d71b0f2-26cb-4ad3-8371-6504ab2e37e2';
  check('a chat (session id) is Chat, even with a port set', kindWord({ claudeSessionId: CHAT, port: 5173 }) === 'Chat');
  check('a session id beats a port', kindWord({ claudeSessionId: CHAT, port: 5173 }) === 'Chat');
  check('no session id but a port is Server', kindWord({ port: 5173 }) === 'Server');
  check('no session id and no port is Shell', kindWord({}) === 'Shell');
  check('an empty-string session id with no port is Shell', kindWord({ claudeSessionId: '' }) === 'Shell');
}

console.log('\nthreadView: runningLabel, localhostUrl, openLocalhostLabel\n');
{
  check('runningLabel', runningLabel(5173) === 'Running on :5173');
  check('localhostUrl', localhostUrl(5173) === 'http://localhost:5173');
  check('openLocalhostLabel', openLocalhostLabel(5173) === 'Open localhost:5173');
}

console.log('\nthreadView: needsCloseConfirm\n');
{
  check('awake with a port needs confirm', needsCloseConfirm({ asleep: false, port: 5173 }) === true);
  check('awake with no port needs no confirm', needsCloseConfirm({ asleep: false, port: undefined }) === false);
  check('asleep with a port needs no confirm (nothing running to lose)', needsCloseConfirm({ asleep: true, port: 5173 }) === false);
  check('asleep with no port needs no confirm', needsCloseConfirm({ asleep: true, port: undefined }) === false);
}

console.log('\nthreadView: closeConfirmText\n');
{
  const t = closeConfirmText(5173);
  check('title', t.title === 'Close the server on :5173?');
  check('body', t.body === 'This thread is listening on :5173. Closing it stops the server.');
  check('confirm label', t.confirm === 'Close thread');
  check('cancel label', t.cancel === 'Cancel');
}

console.log('\nthreadView: needsSleepConfirm\n');
{
  check('awake with a port needs confirm', needsSleepConfirm({ asleep: false, port: 5173 }) === true);
  check('awake with no port needs no confirm', needsSleepConfirm({ asleep: false, port: undefined }) === false);
  check('asleep with a port needs no confirm (nothing running to lose)', needsSleepConfirm({ asleep: true, port: 5173 }) === false);
  check('asleep with no port needs no confirm', needsSleepConfirm({ asleep: true, port: undefined }) === false);
  check('needsSleepConfirm agrees with needsCloseConfirm on every combination',
    [[false, 5173], [false, undefined], [true, 5173], [true, undefined]].every(
      ([asleep, port]) => needsSleepConfirm({ asleep: asleep as boolean, port: port as number | undefined })
        === needsCloseConfirm({ asleep: asleep as boolean, port: port as number | undefined })));
}

console.log('\nthreadView: sleepConfirmText\n');
{
  // `wake` is the thread's wakePlan, built here from real tabs so the text and
  // the wake can never disagree.
  const plan = wakePlan;
  const server = {
    cwd: 'D:\\Work', claudeCwd: undefined, claudeSessionId: undefined as string | undefined, shellId: 'cmd',
    port: 48765, lastCommand: undefined as string | undefined,
  };

  const withCommand = sleepConfirmText(48765, plan({ ...server, lastCommand: 'npm start' }));
  check('title', withCommand.title === 'Sleep the server on :48765?', withCommand.title);
  check('body names the command Wake re-runs',
    withCommand.body === 'This thread is listening on :48765. Sleeping it stops the server; Wake runs npm start again.',
    withCommand.body);
  check('confirm label', withCommand.confirm === 'Sleep thread');
  check('cancel label', withCommand.cancel === 'Cancel');

  const noCommand = sleepConfirmText(48765, plan({ ...server, lastCommand: undefined }));
  check('body falls back to "opens a fresh prompt" with no captured command',
    noCommand.body === 'This thread is listening on :48765. Sleeping it stops the server; Wake opens a fresh prompt.',
    noCommand.body);

  const whitespaceCommand = sleepConfirmText(48765, plan({ ...server, lastCommand: '   ' }));
  check('a whitespace-only command is treated as no command',
    whitespaceCommand.body === 'This thread is listening on :48765. Sleeping it stops the server; Wake opens a fresh prompt.',
    whitespaceCommand.body);

  const emptyCommand = sleepConfirmText(48765, plan({ ...server, lastCommand: '' }));
  check('an empty-string command is treated as no command',
    emptyCommand.body === 'This thread is listening on :48765. Sleeping it stops the server; Wake opens a fresh prompt.',
    emptyCommand.body);

  // plan-02, Fix 9: a thread holding a session id resumes its chat on wake and
  // re-runs nothing, so the text must not promise the command again.
  const chat = sleepConfirmText(48765, plan({
    ...server, claudeSessionId: '3d71b0f2-26cb-4ad3-8371-6504ab2e37e2', lastCommand: 'npm start',
  }));
  check('a thread with a session id: the server stops and Wake resumes the chat',
    chat.body === 'This thread is listening on :48765. Sleeping it stops the server; Wake resumes the chat.',
    chat.body);
  check('and the title is the same', chat.title === 'Sleep the server on :48765?');
  const claudeServer = sleepConfirmText(3000, plan({
    ...server, port: 3000, claudeSessionId: '3d71b0f2-26cb-4ad3-8371-6504ab2e37e2', lastCommand: 'claude',
  }));
  check('a Claude that started the server itself: Wake resumes the chat, never "runs claude again"',
    claudeServer.body === 'This thread is listening on :3000. Sleeping it stops the server; Wake resumes the chat.',
    claudeServer.body);
  const claudeNoId = sleepConfirmText(3000, plan({ ...server, port: 3000, lastCommand: 'claude' }));
  check('no id and `claude` as the last command: no promise to run it again, Wake opens a fresh prompt',
    claudeNoId.body === 'This thread is listening on :3000. Sleeping it stops the server; Wake opens a fresh prompt.',
    claudeNoId.body);
  const badId = sleepConfirmText(48765, plan({ ...server, claudeSessionId: 'not-a-uuid', lastCommand: 'npm start' }));
  check('an invalid session id is no id: Wake runs the command again',
    badId.body === 'This thread is listening on :48765. Sleeping it stops the server; Wake runs npm start again.',
    badId.body);
}

console.log('\nthreadView: foldThreads\n');
{
  const t = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `t${i}` }));

  {
    const threads = t(3);
    const r = foldThreads(threads, 't1', false);
    check('fewer than limit: nothing hidden', r.shown.length === 3 && r.hiddenCount === 0, show(r));
    check('fewer than limit: showMore is false', r.showMore === false);
    check('fewer than limit: not forced open', r.forcedOpen === false);
    check('fewer than limit: shown is the full list in order', r.shown.map(x => x.id).join(',') === 't0,t1,t2');
  }
  {
    const threads = t(5);
    const r = foldThreads(threads, 't4', false);
    check('exactly limit: nothing hidden', r.shown.length === 5 && r.hiddenCount === 0, show(r));
    check('exactly limit: showMore is false', r.showMore === false);
    check('exactly limit: not forced open (last index is inside the fold)', r.forcedOpen === false);
  }
  {
    const threads = t(7);
    const r = foldThreads(threads, 't2', false);
    check('more than limit, collapsed, active inside fold: shows first 5', r.shown.map(x => x.id).join(',') === 't0,t1,t2,t3,t4');
    check('more than limit, collapsed: hiddenCount is 2', r.hiddenCount === 2);
    check('more than limit: showMore is true', r.showMore === true);
    check('active inside fold: not forced open', r.forcedOpen === false);
  }
  {
    const threads = t(7);
    const r = foldThreads(threads, 't2', true);
    check('expanded: shows everything', r.shown.length === 7);
    check('expanded: hiddenCount is 0', r.hiddenCount === 0);
    check('expanded: showMore still true (there is more than the limit)', r.showMore === true);
    check('expanded with active inside fold: not forced open', r.forcedOpen === false);
  }
  {
    const threads = t(7);
    const r = foldThreads(threads, 't6', undefined);
    check('active beyond the fold forces the list open when the list is untouched',
      r.shown.length === 7 && r.hiddenCount === 0, show(r));
    check('active beyond the fold: forcedOpen is true', r.forcedOpen === true);
    check('active beyond the fold: showMore stays true', r.showMore === true);
  }
  {
    const threads = t(7);
    const r = foldThreads(threads, 't6', true);
    check('active beyond the fold and expanded: forcedOpen is still true (regardless of expanded)', r.forcedOpen === true);
  }
  {
    const threads = t(5);
    const r = foldThreads(threads, 't1', false, 3);
    check('custom limit: shows first 3', r.shown.map(x => x.id).join(',') === 't0,t1,t2');
    check('custom limit: hiddenCount is 2', r.hiddenCount === 2);
    check('custom limit: active inside custom fold, not forced', r.forcedOpen === false);
  }
  {
    const threads = t(5);
    const r = foldThreads(threads, 't3', undefined, 3);
    check('custom limit: active beyond the custom fold forces open', r.forcedOpen === true && r.shown.length === 5);
  }
  {
    const threads = t(3);
    const r = foldThreads(threads, 'missing', false);
    check('active id not present in the list: treated as not beyond the fold', r.forcedOpen === false);
  }
  {
    // Phase 7 handoff: a hidden row waiting for you forces the fold open too.
    const threads = t(7);
    const isWaiting = (x: { id: string }) => x.id === 't6';
    const r = foldThreads(threads, 't1', undefined, 5, isWaiting);
    check('a waiting thread beyond the fold (index 6) forces the list open',
      r.forcedOpen === true && r.shown.length === 7, show(r));
  }
  {
    // A waiting thread already inside the fold changes nothing: it is not hidden.
    const threads = t(7);
    const isWaiting = (x: { id: string }) => x.id === 't2';
    const r = foldThreads(threads, 't1', false, 5, isWaiting);
    check('a waiting thread at index 2, already inside the fold, does not force it open',
      r.forcedOpen === false && r.shown.length === 5, show(r));
  }
  {
    // No predicate given at all: behaviour is exactly as before this phase.
    const threads = t(7);
    const r = foldThreads(threads, 't1', false, 5);
    check('no isWaiting predicate keeps the old behaviour (not forced open)', r.forcedOpen === false);
  }
  {
    // AFT-122: a list nobody has touched (undefined) is still held open.
    const threads = t(7);
    const isWaiting = (x: { id: string }) => x.id === 't6';
    const r = foldThreads(threads, 't1', undefined, 5, isWaiting);
    check('untouched list: a waiting thread behind the fold still holds it open',
      r.shown.length === 7 && r.hiddenCount === 0, show(r));
    const a = foldThreads(threads, 't6', undefined, 5);
    check('untouched list: the open thread behind the fold still holds it open',
      a.shown.length === 7 && a.hiddenCount === 0, show(a));
  }
  {
    // AFT-122: Show less (expanded === false) folds even when held open.
    const threads = t(7);
    const isWaiting = (x: { id: string }) => x.id === 't6';
    const r = foldThreads(threads, 't1', false, 5, isWaiting);
    check('Show less folds a list a waiting thread was holding open',
      r.shown.map(x => x.id).join(',') === 't0,t1,t2,t3,t4' && r.hiddenCount === 2, show(r));
    check('Show less: forcedOpen is still reported', r.forcedOpen === true);
    const a = foldThreads(threads, 't6', false, 5);
    check('Show less folds a list the open thread was holding open',
      a.shown.length === 5 && a.hiddenCount === 2, show(a));
    const both = foldThreads(threads, 't5', false, 5, isWaiting);
    check('Show less folds with both the open thread and a waiting thread behind the fold',
      both.shown.length === 5 && both.hiddenCount === 2 && both.showMore === true, show(both));
  }
}

console.log('\nthreadView: projectCounts\n');
{
  const stateCounts = (states: ThreadState[]) => pillCounts(countStates(states));
  const still = [tab('a', { notification: 'done', backgroundTasks: true }), tab('b', { notification: 'done' }), tab('c', { notification: 'background', backgroundTasks: true })];
  check('AFT-149: a finished turn with work still running keeps the hourglass pill', projectCounts(still).background === 2, show(projectCounts(still)));
  check('AFT-149: doneWithBackground is only a done with the flag', still.map(doneWithBackground).join() === 'true,false,false');
  check('AFT-149: an unread mark or sleep wins over it',
    !doneWithBackground(tab('d', { notification: 'done', backgroundTasks: true, unread: true })) && !doneWithBackground(tab('e', { asleep: true, notification: 'done', backgroundTasks: true })));
  check('AFT-149: its status names both', statusText(still[0]) === 'Done, tasks still running' && statusText(still[1]) === 'Done');
  const mixed: ThreadState[] = ['needs-you', 'needs-you', 'working', 'running', 'done', 'quiet', 'asleep'];
  const c = stateCounts(mixed);
  check('needsYou counts only needs-you', c.needsYou === 2, show(c));
  check('working and running are separate counts, not added together (Aryan, 2026-09-25)',
    c.working === 1 && c.running === 1, show(c));
  const spinning = stateCounts(['working', 'background', 'running', 'running']);
  check('background is its own count, not under working (Aryan, 2026-09-25: the hourglass)',
    spinning.working === 1 && spinning.background === 1, show(spinning));
  check('background is zero when none', c.background === 0, show(c));
  const bgOnly = stateCounts(['background', 'background', 'quiet']);
  check('a project with only background threads has no spinner pill',
    bgOnly.background === 2 && bgOnly.working === 0 && bgOnly.running === 0, show(bgOnly));
  check('only servers count under running (the play pill)', spinning.running === 2, show(spinning));
  const chatOnly = stateCounts(['working', 'quiet']);
  check('a project with only a working chat has no play pill', chatOnly.running === 0 && chatOnly.working === 1, show(chatOnly));
  const serverOnly = stateCounts(['running', 'asleep']);
  check('a project with only a server has no spinner pill', serverOnly.working === 0 && serverOnly.running === 1, show(serverOnly));
  const none = stateCounts(['quiet', 'done', 'asleep']);
  check('all zero when nothing needs-you/working/running', none.needsYou === 0 && none.working === 0 && none.running === 0, show(none));
  check('empty list is zero and zero', stateCounts([]).needsYou === 0 && stateCounts([]).running === 0);

  const withCompacting = stateCounts(['compacting', 'compacting', 'working']);
  check('compacting is its own count, not in working or running (Phase 8 handoff, Aryan)',
    withCompacting.compacting === 2 && withCompacting.working === 1 && withCompacting.running === 0, show(withCompacting));
  check('compacting is zero when none', c.compacting === 0);

  const withUnread = stateCounts(['unread', 'needs-you', 'working']);
  check('needsYou counts unread alongside needs-you (Phase 7, "waiting for you")',
    withUnread.needsYou === 2, show(withUnread));
  check('an asleep unread thread still counts as needsYou (via threadState, since asleep never wins over unread)',
    stateCounts([threadState({ asleep: true, unread: true })]).needsYou === 1);
}

console.log('\nthreadView: toastMessage\n');
{
  check('AFT-149: an agent still running is named', toastMessage('background', true) === 'Done, agent still running');
  const cases: [TabNotification, string][] = [
    ['attention', 'Needs permission'],
    ['done', 'Done'],
    ['background', 'Done, tasks still running'],
    ['compacting', 'Compacting context'],
    ['working', ''],
  ];
  for (const [type, expected] of cases) {
    check(`toastMessage(${type}) is "${expected || '(empty, no toast)'}"`, toastMessage(type) === expected);
  }
}

console.log('\nthreadView: initialScreen\n');
{
  check('no projects still opens Home', initialScreen([]) === 'home');
  check('one project opens Home', initialScreen([group('A')]) === 'home');
  check('several projects open Home', initialScreen([group('A'), group('B')]) === 'home');
}

console.log('\nthreadView: nextActiveTabAfterArchive\n');
{
  const tabs = [
    tab('t1', { groupId: 'A' }),
    tab('t2', { groupId: 'A' }),
    tab('t3'),
    tab('t4', { groupId: 'B' }),
  ];
  check('an active thread outside the archived project is kept',
    nextActiveTabAfterArchive(tabs, 't3', ['A']) === 't3');
  check('an active thread inside the archived project hands over to the first thread outside it',
    nextActiveTabAfterArchive(tabs, 't1', ['A']) === 't3', show(nextActiveTabAfterArchive(tabs, 't1', ['A'])));
  check('a thread in a second archived project is skipped',
    nextActiveTabAfterArchive([tab('x', { groupId: 'A' }), tab('y', { groupId: 'B' }), tab('z')], 'x', ['A', 'B']) === 'z');
  check('the active thread is left alone when every thread is in an archived project',
    nextActiveTabAfterArchive([tab('x', { groupId: 'A' }), tab('y', { groupId: 'A' })], 'x', ['A']) === 'x');
  check('an unknown active id is left alone',
    nextActiveTabAfterArchive(tabs, 'gone', ['A']) === 'gone');
  check('a General thread is never treated as archived',
    nextActiveTabAfterArchive([tab('g'), tab('a', { groupId: 'A' })], 'g', ['A']) === 'g');
}

console.log('\nthreadView: statusText (the hover card Status row)\n');
{
  check('a quiet thread has no status', statusText(tab('q')) === undefined);
  check('an asleep thread reads Asleep with no age', statusText(tab('a', { asleep: true, sleptAt: 1 })) === 'Asleep');
  check('a server reads Running on its port', statusText(tab('s', { port: 5173 })) === 'Running on :5173');
  check('a working chat reads Working', statusText(tab('w', { notification: 'working' })) === 'Working');
  check('background reads Background tasks', statusText(tab('b', { notification: 'background' })) === 'Background tasks');
  check('needs-you reads Needs you', statusText(tab('n', { notification: 'attention' })) === 'Needs you');
  check('an asleep thread marked unread reads Unread', statusText(tab('u', { asleep: true, unread: true })) === 'Unread');
  check('an asleep server reads Asleep, not its port', statusText(tab('x', { asleep: true, port: 5173 })) === 'Asleep');
}

console.log('\nthreadView: placeThread (dragging a thread)\n');
{
  const list = [
    tab('g1'),
    tab('a1', { groupId: 'a' }), tab('a2', { groupId: 'a' }), tab('a3', { groupId: 'a' }),
    tab('b1', { groupId: 'b' }), tab('b2', { groupId: 'b' }),
  ];
  const order = (ts: Tab[]) => ts.map(t => `${t.id}${t.groupId ? ':' + t.groupId : ''}`).join(',');

  check('a thread dragged between two threads of its own project lands there',
    order(placeThread(list, 'a3', 'a', 'a2')) === 'g1,a1:a,a3:a,a2:a,b1:b,b2:b');
  check('dragged between two threads of another project, it joins that project there',
    order(placeThread(list, 'a1', 'b', 'b2')) === 'g1,a2:a,a3:a,b1:b,a1:b,b2:b');
  check('dropped on a project row (before its first thread) it goes in at the top',
    order(placeThread(list, 'b2', 'a', 'a1')) === 'g1,b2:a,a1:a,a2:a,a3:a,b1:b');
  check('after a project\'s last thread',
    order(placeThread(list, 'a1', 'b', null)) === 'g1,a2:a,a3:a,b1:b,b2:b,a1:b');
  {
    const out = placeThread(list, 'a2', undefined, 'g1');
    check('taken out of its project into General, above the General thread',
      order(out) === 'a2,g1,a1:a,a3:a,b1:b,b2:b', order(out));
    check('a General thread carries no groupId key at all', !('groupId' in out[0]));
  }
  check('into General with no anchor: after the last General thread',
    order(placeThread(list, 'b1', undefined, null)) === 'g1,b1,a1:a,a2:a,a3:a,b2:b');
  check('into a project with no threads: the end of the list',
    order(placeThread(list, 'a1', 'c', null)) === 'g1,a2:a,a3:a,b1:b,b2:b,a1:c');
  check('the other threads keep their order', order(placeThread(list, 'a2', 'b', 'b1').filter(t => t.id !== 'a2')) === 'g1,a1:a,a3:a,b1:b,b2:b');
  check('dropped where it already is changes nothing', placeThread(list, 'a2', 'a', 'a3') === list);
  check('dropped before itself changes nothing', placeThread(list, 'a2', 'a', 'a2') === list);
  check('an unknown thread changes nothing', placeThread(list, 'zz', 'a', null) === list);
}

console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail > 0 ? 1 : 0);
