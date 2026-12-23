// Unit tests for what the usage card shows. Run directly on Node 24+ (strips types):
//   node src/renderer/usageView.test.ts
// Exits 0 if all pass, 1 on any failure.

import { BIG_NUMBER, EXPECTED_LIMITS, breakdownPhase, failText, isBigNumber, isReading, limitTone, limitsPhase, pendingLimitRows, plainText, splitLinks } from './usageView.ts';
import type { UsageState } from '../usage-screen.ts';

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) { console.log(`  PASS  ${name}`); pass++; }
  else { console.log(`  FAIL  ${name}${detail ? '  (' + detail + ')' : ''}`); fail++; }
}

const limits = [{ id: 'session', title: 'Current session', tag: null, percent: 4, marker: null, lines: ['Resets 3:20am'] }];
const state = (p: Partial<UsageState>): UsageState => ({ status: 'idle', usage: null, updated: null, error: null, ...p });
const withUsage = (breakdown: boolean, scanning = false) => ({ limits, breakdown: breakdown ? { title: '', lines: [], tips: [], groups: [] } : null, scanning, above: [], below: [] });

console.log('\nusageView: bar tones and big numbers\n');
{
  check('4% is blue', limitTone(4) === 'ok');
  check('74% is still blue', limitTone(74) === 'ok');
  check('75% turns yellow', limitTone(75) === 'warn');
  check('89% is yellow', limitTone(89) === 'warn');
  check('90% turns red', limitTone(90) === 'crit');
  check('the big-number line is 50', BIG_NUMBER === 50);
  check('49 is not big', isBigNumber(49) === false);
  check('50 is big', isBigNumber(50) === true);
  check('76 is big', isBigNumber(76) === true);
}

console.log('\nusageView: the limits phase\n');
{
  check('no state yet is a skeleton', limitsPhase(null) === 'skeleton');
  check('loading with no numbers is a skeleton', limitsPhase(state({ status: 'loading' })) === 'skeleton');
  check('limits on screen are ready, even while still loading', limitsPhase(state({ status: 'loading', usage: withUsage(false) })) === 'ready');
  check('a finished read is ready', limitsPhase(state({ status: 'ready', usage: withUsage(true) })) === 'ready');
  check('an error with no numbers has failed', limitsPhase(state({ status: 'error', error: 'timeout' })) === 'failed');
  check('an error that keeps the last numbers stays ready', limitsPhase(state({ status: 'error', error: 'timeout', usage: withUsage(true) })) === 'ready');
}

console.log('\nusageView: skeleton rows kept while limits arrive\n');
{
  const two = { limits: [limits[0], { ...limits[0], id: 'week' }], breakdown: null, scanning: true, above: [], below: [] };
  const three = { limits: [limits[0], { ...limits[0], id: 'week' }, { ...limits[0], id: 'week-fable' }], breakdown: null, scanning: true, above: [], below: [] };
  check('three limits are expected', EXPECTED_LIMITS === 3);
  check('no state yet keeps three skeleton rows', pendingLimitRows(null) === 3);
  check('loading with nothing keeps three', pendingLimitRows(state({ status: 'loading' })) === 3);
  check('two arrived, Fable still to come: one skeleton row stays', pendingLimitRows(state({ status: 'loading', usage: two })) === 1);
  check('all three arrived: none left', pendingLimitRows(state({ status: 'loading', usage: three })) === 0);
  check('a finished read with two limits holds nothing back', pendingLimitRows(state({ status: 'ready', usage: { ...two, scanning: false } })) === 0);
  check('a failed read holds nothing back', pendingLimitRows(state({ status: 'error', error: 'timeout' })) === 0);
}

console.log('\nusageView: the breakdown phase\n');
{
  check('no state yet is a skeleton', breakdownPhase(null) === 'skeleton');
  check('loading with limits but no breakdown is a skeleton', breakdownPhase(state({ status: 'loading', usage: withUsage(false, true) })) === 'skeleton');
  check('a breakdown is ready', breakdownPhase(state({ status: 'loading', usage: withUsage(true) })) === 'ready');
  check('a refresh keeps the old breakdown', breakdownPhase(state({ status: 'loading', updated: 1, usage: withUsage(true) })) === 'ready');
  check('a finished read with none is none', breakdownPhase(state({ status: 'ready', usage: withUsage(false) })) === 'none');
  check('a finished read still scanning is a skeleton', breakdownPhase(state({ status: 'ready', usage: withUsage(false, true) })) === 'skeleton');
}

console.log('\nusageView: reading and failing\n');
{
  check('loading is reading', isReading(state({ status: 'loading' })) === true);
  check('ready is not reading', isReading(state({ status: 'ready' })) === false);
  check('no state is not reading', isReading(null) === false);
  check('not installed says so', failText('not-installed') === 'Claude Code was not found');
  check('anything else is one plain line', failText('timeout') === "Couldn't read usage" && failText(null) === "Couldn't read usage");
}

console.log('\nusageView: the whole text when no limit is recognised\n');
{
  const none = { limits: [], above: [], below: [], breakdown: null, scanning: false };
  check('the text is shown when there is no limit', plainText(state({ status: 'ready', usage: { ...none, text: 'All of it' } })) === 'All of it');
  check('never when a limit was read', plainText(state({ status: 'ready', usage: { ...withUsage(true), text: 'All of it' } })) === null);
  check('nothing while loading', plainText(null) === null && plainText(state({ status: 'loading' })) === null);
}

console.log('\nusageView: addresses in the text\n');
{
  const urls = (t: string) => JSON.stringify(splitLinks(t).filter((p) => p.url).map((p) => p.url));
  check('an address with no https is a link, its full stop is not', urls('by Dec 24 at clau.de/reset. Terms: clau.de/2x-terms') === '["https://clau.de/reset","https://clau.de/2x-terms"]', urls('by Dec 24 at clau.de/reset. Terms: clau.de/2x-terms'));
  check('the parts make the text again', splitLinks('a clau.de/x b').map((p) => p.text).join('') === 'a clau.de/x b');
  check('a command, a folder and a time zone are not links', urls('run /clear · D:\\work\\a.md · src/a.ts/b · (Asia/Kolkata)') === '[]', urls('run /clear · D:\\work\\a.md · src/a.ts/b · (Asia/Kolkata)'));
}

console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
