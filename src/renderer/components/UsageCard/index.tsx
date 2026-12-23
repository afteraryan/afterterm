// The usage card (AFT-85): a small card in the middle of the window, opened from the gauge at the
// bottom of the rail or with Ctrl+Shift+U. Nothing is read until it opens (main starts a hidden
// Claude Code, see src/usage-reader.ts). Two tabs: Limits (the bars, which arrive first) and
// Breakdown (what is using the limits, which arrives a few seconds later). Designed with Aryan on
// 2026-11-13 against docs/mockups/usage-card.html; since 2026-12-23 (AFT-165) every word in it is
// Claude Code's own, so what Claude Code adds to /usage shows here too. A skeleton on
// every read (a refresh included: main clears the old numbers when a read starts), and motion on the
// resize, the tab change and the values arriving.
//
// The card keeps its elements in place (no rebuild per update), so the height, the tab highlight and
// the bars can animate between states instead of jumping.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { UsageNotice, UsageState } from '../../../usage-screen';
import { IconRestart, IconX } from '../Icons';
import { MascotSad } from './MascotSad';
import { breakdownPhase, failText, isBigNumber, isReading, limitTone, limitsPhase, pendingLimitRows, plainText, splitLinks } from '../../usageView';
import './UsageCard.css';

type TabId = 'limits' | 'breakdown';
const CLOSE_MS = 170;

/** The grey block shown in place of a value that has not arrived. */
function Sk({ w, h }: { w: number; h?: number }) {
  return <i className="u-sk" style={{ width: w, height: h }} />;
}

/** A bar that grows from empty when it first appears, then follows the value. */
function Bar({ percent, marker, index }: { percent: number; marker: number | null; index: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOn(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, []);
  return (
    <div className="u-trk">
      <div
        className={'u-fill ' + limitTone(percent)}
        style={{ width: on ? `${percent}%` : '0%', transitionDelay: `${index * 90}ms` }}
      />
      {marker !== null && <i className="u-mark" style={{ left: `${marker}%` }} />}
    </div>
  );
}

/** Claude Code's own words, with the addresses in them (clau.de/2x-terms) as links. */
function Words({ text }: { text: string }) {
  return (
    <>
      {splitLinks(text).map((p, i) => p.url
        ? <a key={i} href={p.url} onClick={e => { e.preventDefault(); window.afterterm.shell.openExternal(p.url!); }}>{p.text}</a>
        : p.text)}
    </>
  );
}

function Notice({ n }: { n: UsageNotice }) {
  return (
    <div className="u-note u-rv">
      <span className="u-name"><Words text={n.title} /></span>
      {n.lines.map((l, i) => <span className="u-sub" key={i}><Words text={l} /></span>)}
    </div>
  );
}

function LimitsPane({ s }: { s: UsageState | null }) {
  const text = plainText(s);
  if (text) return <pre className="u-text u-rv"><Words text={text} /></pre>;
  const phase = limitsPhase(s);
  if (phase === 'failed') return <p className="u-fail">{failText(s?.error ?? null)}</p>;
  // Rows still to come stay as skeletons, so the card keeps its height while the limits arrive.
  const pending = Array.from({ length: pendingLimitRows(s) }, (_x, i) => (
    <div className="u-row" key={`sk-${i}`}>
      <div className="u-top"><Sk w={130} /><Sk w={52} /></div>
      <div className="u-trk" />
      <span className="u-sub"><Sk w={190} h={9} /></span>
    </div>
  ));
  if (phase === 'skeleton') return <>{pending}</>;
  const u = s!.usage!;
  return (
    <>
      {u.above.map(n => <Notice n={n} key={n.title} />)}
      {u.limits.map((l, i) => (
        <div className="u-row" key={l.id} data-limit={l.id}>
          <div className="u-top">
            <span className="u-name">{l.title}{l.tag && <> · <b>{l.tag}</b></>}</span>
            <span className="u-pct u-rv" style={{ animationDelay: `${i * 80 + 60}ms` }}>{l.percent}% used</span>
          </div>
          <Bar percent={l.percent} marker={l.marker} index={i} />
          {l.lines.map((t, j) => (
            <span className="u-sub u-rv" key={j} style={{ animationDelay: `${i * 80}ms` }}><Words text={t} /></span>
          ))}
        </div>
      ))}
      {pending}
      {u.below.map(n => <Notice n={n} key={n.title} />)}
    </>
  );
}

function BreakdownSkeleton() {
  return (
    <div className="u-bd">
      <div className="u-hd"><Sk w={190} h={12} /></div>
      {[230, 200, 215, 180, 240].map((w, i) => (
        <div className="u-tp" key={i}><span className="u-n"><Sk w={30} /></span><span><Sk w={w} /></span></div>
      ))}
      <div className="u-lists">
        {[0, 1, 2].map(i => (
          <div key={i}>
            <div className="u-tt"><Sk w={70} /></div>
            {[100, 84, 92].map((w, j) => <div className="u-li" key={j}><Sk w={w} /><Sk w={22} /></div>)}
          </div>
        ))}
      </div>
    </div>
  );
}

function BreakdownPane({ s }: { s: UsageState | null }) {
  const phase = breakdownPhase(s);
  // AFT-93: a read that ended with no breakdown used to draw nothing, so the pane had no height and
  // the card collapsed to its tab bar. Now the skeleton stays in place, hidden, to hold the height
  // the card had while loading, and the sad mascot with one line sits in the middle of it.
  if (phase === 'none') {
    return (
      <div className="u-held" data-breakdown="none">
        <div className="u-held-skel" aria-hidden="true"><BreakdownSkeleton /></div>
        <div className="u-none">
          <MascotSad height={190} />
          <p>No breakdown here</p>
        </div>
      </div>
    );
  }
  if (phase === 'skeleton') return <BreakdownSkeleton />;
  const b = s!.usage!.breakdown!;
  return (
    <div className="u-bd">
      <div className="u-hd u-rv">{b.title}</div>
      {b.lines.map((l, i) => <span className="u-sub u-rv" key={i}><Words text={l} /></span>)}
      {b.tips.map((t, i) => (
        <div className="u-tp u-rv" key={i} style={{ animationDelay: `${60 + i * 55}ms` }}>
          <span className={'u-n' + (isBigNumber(t.percent) ? ' hi' : '')}>{t.percent}%</span>
          <span className="u-tip"><Words text={t.text} /></span>
        </div>
      ))}
      {b.groups.length > 0 && (
        <div className="u-lists">
          {b.groups.map((g, j) => (
            <div className="u-rv" key={g.title} style={{ animationDelay: `${360 + j * 90}ms` }}>
              <div className="u-tt">{g.title}</div>
              {g.items.map(it => (
                <div className="u-li" key={it.name}>
                  <span>{it.name}</span>
                  <span className={'u-n' + (isBigNumber(it.percent) ? ' hi' : '')}>{it.percent}%</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function UsageCard({ onClose }: { onClose: () => void }) {
  const [s, setS] = useState<UsageState | null>(null);
  const [picked, setTab] = useState<TabId>('limits');
  // The whole screen as text is one page: no tabs, and a wider card so its lines do not wrap (AFT-166).
  const text = plainText(s) !== null;
  const tab: TabId = text ? 'limits' : picked;
  const [closing, setClosing] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const [still, setStill] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);
  const limitsRef = useRef<HTMLDivElement>(null);
  const breakdownRef = useRef<HTMLDivElement>(null);
  const segRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const closingRef = useRef(false);

  // Read on open and listen. Every open starts a new read of the hidden Claude Code (or joins one
  // that is still running); main then pushes every change.
  useEffect(() => {
    const off = window.afterterm.usage.onUpdate(setS);
    void window.afterterm.usage.read().then(setS);
    return off;
  }, []);

  const requestClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    window.setTimeout(onClose, CLOSE_MS);
  };

  // Escape closes; so does the shortcut again (app.tsx sends this event while the card is open).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); requestClose(); } };
    const onToggle = () => requestClose();
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('usage:close', onToggle);
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('usage:close', onToggle); };
  }, []);

  // Focus moves into the card so Escape works, and goes back to where it was on close.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    cardRef.current?.focus({ preventScroll: true });
    return () => { prev?.focus?.({ preventScroll: true }); };
  }, []);

  // The card's height follows the visible pane, including while its content changes (a skeleton
  // becoming rows), so the resize is one smooth motion. The first measurement is not animated.
  useLayoutEffect(() => {
    const measure = () => {
      const pane = tab === 'limits' ? limitsRef.current : breakdownRef.current;
      if (pane) setHeight(pane.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (limitsRef.current) ro.observe(limitsRef.current);
    if (breakdownRef.current) ro.observe(breakdownRef.current);
    return () => ro.disconnect();
  }, [tab]);
  useEffect(() => {
    if (height === null) return;
    const a = requestAnimationFrame(() => requestAnimationFrame(() => setStill(false)));
    return () => cancelAnimationFrame(a);
  }, [height === null]);

  // The tab highlight slides under the chosen tab.
  useLayoutEffect(() => {
    const seg = segRef.current, th = thumbRef.current;
    const btn = seg?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    if (!seg || !th || !btn) return;
    th.style.width = `${btn.offsetWidth}px`;
    th.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, [tab, text]);

  const reading = isReading(s);
  const refresh = () => { if (!reading) void window.afterterm.usage.read().then(setS); };

  return (
    <div className={'modal-overlay u-scrim' + (closing ? ' out' : '')} data-usage-card="" onMouseDown={requestClose}>
      <div
        ref={cardRef}
        className={'u-card' + (text ? ' wide' : '')}
        role="dialog"
        aria-label="Usage"
        tabIndex={-1}
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="u-head">
          <h2>Usage</h2>
          <div className="u-seg" role="tablist" ref={segRef} hidden={text}>
            <span className="u-th" ref={thumbRef} />
            <button role="tab" data-tab="limits" aria-selected={tab === 'limits'} className={tab === 'limits' ? 'on' : ''} onClick={() => setTab('limits')}>Limits</button>
            <button role="tab" data-tab="breakdown" aria-selected={tab === 'breakdown'} className={tab === 'breakdown' ? 'on' : ''} onClick={() => setTab('breakdown')}>Breakdown</button>
          </div>
          <button className={'u-ib' + (reading ? ' u-reading' : '')} data-tip="Refresh" aria-label="Refresh" data-usage-refresh="" onClick={refresh}>
            <IconRestart size={15} />
          </button>
          <button className="u-ib" data-tip="Close" aria-label="Close" data-usage-close="" onClick={requestClose}>
            <IconX size={15} />
          </button>
        </div>
        <div className={'u-body' + (still ? ' still' : '')} style={height === null ? undefined : { height }}>
          <div className={'u-pane limits' + (tab === 'limits' ? ' on' : '')} ref={limitsRef} data-pane="limits"><LimitsPane s={s} /></div>
          <div className={'u-pane breakdown' + (tab === 'breakdown' ? ' on' : '')} ref={breakdownRef} data-pane="breakdown"><BreakdownPane s={s} /></div>
        </div>
      </div>
    </div>
  );
}
