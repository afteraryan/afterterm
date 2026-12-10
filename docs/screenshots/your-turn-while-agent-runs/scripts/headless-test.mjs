// AFT-149 and AFT-152, tested with no window on any monitor (Aryan was working on
// both). The real hook script's titles go into the app's real page (its own xterm,
// state rules, sidebar and rail) and the toast it pushes into the real toast page,
// both in a headless Edge. Only main is played by a stub: no Electron, no shells.
//
//   npx vite build --config vite.renderer.config.ts --outDir <dir> --emptyOutDir
//   node docs/screenshots/your-turn-while-agent-runs/scripts/headless-test.mjs <dir> <scratch dir>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { Cdp } from '../../../../scripts/agent-harness/lib.mjs';

const [dist, scratch] = process.argv.slice(2).map(p => path.resolve(p));
const shots = path.resolve('docs/screenshots/your-turn-while-agent-runs');
const PORT = 9471, WEB = 9472;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (name, ok, detail) => {
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);
  if (ok) pass++; else fail++;
};

// The hook as Claude Code runs it, without this session's own afterterm variables,
// so nothing is written to a real thread's files.
function hook(payload) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(AFTERTERM|CLAUDE)/i.test(k)));
  const r = spawnSync('pwsh', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'assets/hooks/afterterm-notify.ps1'], {
    input: JSON.stringify({ cwd: 'C:\\work\\photos', ...payload }), env: { ...env, AFTERTERM: '1' }, encoding: 'utf8', windowsHide: true,
  });
  return r.stdout.trim() ? JSON.parse(r.stdout).terminalSequence : '';
}
const agent = { id: 'a1', type: 'subagent', status: 'running', description: 'Build the index', agent_type: 'general-purpose' };
const server = { id: 's1', type: 'shell', status: 'running', description: 'Dev server', command: 'npm run dev' };

// Runs in the page before the app: window.afterterm with nothing behind it.
function stub() {
  const now = Date.now();
  const tab = (id, groupId, title) => ({ id, groupId, title, customName: title, shellId: 'cmd', lastActiveAt: now, asleep: false, claudeSessionId: `00000000-0000-4000-8000-00000000000${id.slice(1)}` });
  const group = (id, label, color) => ({ id, label, color, collapsed: false, pinned: false, archived: false, lastActiveAt: now, history: [] });
  const on = {};
  window.__on = on;
  window.__calls = [];
  const answers = {
    'shells.list': [{ id: 'cmd', name: 'Command Prompt' }],
    'session.load': {
      version: 3, activeTabId: 't3', ui: {},
      tabs: [tab('t1', 'g1', 'Add photo search'), tab('t2', 'g1', 'Resize on upload'), tab('t3', 'g2', 'Fix the login page')],
      groups: [group('g1', 'Photos', 'blue'), group('g2', 'Website', 'orange')],
    },
    'recovery.state': { threads: ['t1', 't2', 't3'].map(tabId => ({ tabId })), ui: { screen: 'workspace', activeTabId: 't3' } },
    'pty.create': { pid: 1, attached: true, cols: 100, rows: 30 },
    'update.get': { phase: 'idle', status: 'idle', auto: true, available: null },
    'activity.get': { days: {}, reading: false, filling: false, ready: true },
    'loops.list': [], 'chatStart.waiting': [], 'editors.list': [], 'editors.prefsPathInvalid': false,
    'projects.checkFolders': {}, 'git.infoMany': [], 'files.stat': {}, 'files.find': {},
    'notifier.mainFocused': false,
  };
  const area = name => new Proxy({}, {
    get: (_, key) => (...args) => {
      const id = `${name}.${String(key)}`;
      const cb = args.find(a => typeof a === 'function');
      if (cb) { on[args[0] === cb ? id : `${id}:${args[0]}`] = cb; return () => {}; }
      window.__calls.push({ id, args });
      return Promise.resolve(id in answers ? answers[id] : null);
    },
  });
  const fixed = { version: '0', appVersion: '0.23.0', env: { userProfile: 'C:\\Users\\test' }, app: { lastOpenedAt: null, homeDir: 'C:\\Users\\test' } };
  window.afterterm = new Proxy(fixed, { get: (t, k) => (k in t ? t[k] : (t[k] = area(String(k)))) });
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const web = http.createServer((req, res) => {
  const f = path.join(dist, req.url === '/' || req.url.startsWith('/?') ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(WEB, '127.0.0.1');
const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
  '--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(scratch, 'edge-test')}`, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });

async function page(url, width, height) {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = await Cdp.connect(t.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  const errors = [];
  (cdp.listeners.get('Runtime.exceptionThrown') ?? cdp.listeners.set('Runtime.exceptionThrown', []).get('Runtime.exceptionThrown'))
    .push(p => errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text));
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${stub})()` });
  await cdp.send('Page.navigate', { url });
  await sleep(2500);
  const ev = async expression => {
    const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const mouse = (type, x, y) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
  return {
    ev, errors,
    move: (x, y) => mouse('mouseMoved', x, y),
    click: async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await sleep(250); },
    box: sel => ev(`(() => { const r = document.querySelector(${JSON.stringify(sel)})?.getBoundingClientRect(); return r && { x: r.x, y: r.y, w: r.width, h: r.height }; })()`),
    shot: async name => fs.writeFileSync(path.join(shots, name), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')),
  };
}

try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(250); } }
  const app = await page(`http://127.0.0.1:${WEB}/`, 1200, 700);
  const overlay = await page(`http://127.0.0.1:${WEB}/?notifier=1`, 420, 220);
  const feed = async (tab, seq) => { await app.ev(`window.__on['pty.onData:${tab}'](${JSON.stringify(seq)})`); await sleep(400); };
  const row = tab => app.ev(`[...document.querySelectorAll('.side-panel [data-tid="${tab}"] [data-state]')].map(e => e.dataset.state).join('+')`);
  const rail = () => app.ev(`[...document.querySelectorAll('[data-tile]')].map(t => t.dataset.tile + ':' + [...t.querySelectorAll('[data-badge]')].map(b => b.dataset.badge + b.textContent).join(',')).join(' ')`);
  const pill = () => app.ev(`document.querySelector('.side-panel .pj .sig.bg')?.textContent ?? ''`);
  const pushed = () => app.ev(`window.__calls.filter(c => c.id === 'notify.push').map(c => c.args[0])`);
  const clickRow = async tab => { const b = await app.box(`.side-panel [data-tid="${tab}"]`); await app.click(b.x + 60, b.y + b.h / 2); };
  const eq = (name, got, want) => check(name, got === want, { got, want });

  console.log('\nThe turn ends with an agent still running, another chat open');
  await feed('t1', hook({ hook_event_name: 'UserPromptSubmit' }));
  eq('mid-turn: the spinner', await row('t1'), 'working');
  eq('the hook says nothing when an agent ends', hook({ hook_event_name: 'SubagentStop', background_tasks: [] }), '');
  eq('so no toast mid-turn', (await pushed()).length, 0);
  await feed('t1', hook({ hook_event_name: 'Stop', background_tasks: [agent] }));
  eq('the row: hourglass, then check', await row('t1'), 'background+done');
  eq('the rail: finished 1', await rail(), 'g1:finished1');
  eq('the project keeps its hourglass pill', await pill(), '1');
  let toasts = await pushed();
  eq('one toast', toasts.length, 1);
  eq('its words', toasts[0]?.message, 'Done, agent still running');
  await app.move(700, 400);
  await app.shot('01-turn-ended-agent-running-check-and-hourglass-on-the-row-and-rail.png');
  const r1 = await app.box('.side-panel [data-tid="t1"]');
  await app.move(r1.x + 60, r1.y + r1.h / 2);
  await sleep(600);
  eq('the hover card says both', await app.ev(`document.querySelector('.hc-status-text')?.textContent`), 'Done, still running');
  check('and its words are not cut', await app.ev(`(e => e.scrollWidth <= e.clientWidth)(document.querySelector('.hc-status-text'))`));
  await app.shot('02-hover-card-status.png');
  await app.move(700, 400);

  console.log('\nThe toast');
  const show = async t => { await overlay.ev(`window.__on['notifier.onPush'](${JSON.stringify(t)})`); await sleep(500); };
  const cards = () => overlay.ev(`document.querySelectorAll('.notif-card').length`);
  const clicks = () => overlay.ev(`window.__calls.filter(c => c.id === 'notifier.clickTab').length`);
  await show(toasts[0]);
  const card = await overlay.box('.notif-card'), x = await overlay.box('.notif-dismiss'), glass = await overlay.box('.notif-running');
  check('the hourglass and the close button do not overlap', glass && glass.x + glass.w <= x.x, { glass, x });
  check('the close button reaches the top, right and bottom edges', Math.abs(x.h - card.h) < 1 && Math.abs(x.x + x.w - card.x - card.w) < 1 && x.w >= 44, { card, x });
  check('the project name and the message are whole', await overlay.ev(`[...document.querySelectorAll('.notif-project-name, .notif-message, .notif-sub')].every(e => e.scrollWidth <= e.clientWidth || getComputedStyle(e).overflow === 'visible')`));
  await overlay.move(5, 5);
  await overlay.shot('03-toast-done-agent-still-running.png');
  await overlay.move(x.x + x.w / 2, x.y + x.h / 2);
  await sleep(300);
  await overlay.shot('04-toast-pointer-on-the-close-button.png');
  await overlay.click(x.x + 4, x.y + x.h - 4);
  check('a click at the close button\'s far corner closes it and opens nothing', await cards() === 0 && await clicks() === 0, [await cards(), await clicks()]);
  await show(toasts[0]);
  await overlay.click(card.x + 120, card.y + card.h / 2);
  check('a click on the rest opens the chat', await cards() === 0 && await clicks() === 1, [await cards(), await clicks()]);

  console.log('\nOpening the chat, then the agent ends too');
  await app.ev(`window.__on['notify.onActivateTab']('t1')`);
  await sleep(400);
  eq('the check is gone, the hourglass stays', await row('t1'), 'background');
  eq('the header chip', await app.ev(`document.querySelector('[data-chip]')?.textContent`), 'Background tasks');
  eq('the rail is empty', await rail(), '');
  await app.shot('05-chat-opened-the-hourglass-stays.png');
  await clickRow('t3');
  await feed('t1', hook({ hook_event_name: 'UserPromptSubmit' }));
  eq('Claude reads the agent\'s result: the spinner', await row('t1'), 'working');
  await feed('t1', hook({ hook_event_name: 'Stop', background_tasks: [] }));
  eq('then done alone', await row('t1'), 'done');
  eq('and no hourglass pill', await pill(), '');
  toasts = await pushed();
  check('a second toast, "Done"', toasts.length === 2 && toasts[1].message === 'Done' && toasts[1].type === 'done', toasts);
  await app.shot('06-agent-finished-too-done-alone.png');

  console.log('\nA dev server, and a chat that is on screen');
  await feed('t2', hook({ hook_event_name: 'Stop', background_tasks: [server] }));
  toasts = await pushed();
  eq('a server is not called an agent', toasts.at(-1).message, 'Done, tasks still running');
  await show(toasts[1]);
  await show(toasts[2]);
  await overlay.move(5, 5);
  await overlay.shot('07-toasts-done-and-tasks-still-running.png');
  const before = toasts.length;
  await feed('t3', hook({ hook_event_name: 'Stop', background_tasks: [agent] }));
  eq('the chat being looked at: the hourglass only', await row('t3'), 'background');
  eq('and no toast', (await pushed()).length, before);
  check('no page errors', app.errors.length === 0 && overlay.errors.length === 0, [app.errors, overlay.errors]);
} catch (e) {
  fail++;
  console.log('  FAIL  the test stopped:', e.stack);
} finally {
  web.close();
  spawnSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { windowsHide: true });
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
