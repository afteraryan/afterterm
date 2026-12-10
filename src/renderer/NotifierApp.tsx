import React, { useState, useEffect, useCallback, useRef } from 'react';
import './NotifierApp.css';
import { IconBell, IconCheck, IconHourglass, IconCompact, IconX, IconFolder, ProjectIcon } from './components/Icons';
import { isProjectIconId } from './components/TabBar/types';
import { applyProjectLook } from './threadView';
import {
  initialToastClock, syncToasts, setMainFocus, setHoveredToast, setOnScreen, expiredToasts, nextDeadline,
} from './toastExpiry';
import type { ToastClock } from './toastExpiry';

export type NotifType = 'done' | 'attention' | 'background' | 'compacting';

export interface NotifierToast {
  id: string;
  tabId: string;
  type: NotifType;
  primaryLabel: string;
  secondaryLabel?: string;
  projectColor?: string;
  projectIcon?: string;
  projectId?: string;
  message: string;
}

// The state icon and tint for each toast type, the same language as the
// sidebar's StateIcon (Icons.tsx): amber bell for a permission prompt, green
// check for done, and a neutral grey icon for compacting. Background is a turn that
// ended with work still running, so it is the green check too, with the hourglass at
// the card's right end (AFT-149).
const TYPE_META: Record<NotifType, { Icon: React.ComponentType<{ size?: number }>; rgb: string }> = {
  attention:  { Icon: IconBell,      rgb: '251, 191, 36' },
  done:       { Icon: IconCheck,     rgb: '74, 222, 128' },
  background: { Icon: IconCheck,     rgb: '74, 222, 128' },
  compacting: { Icon: IconCompact,   rgb: '180, 180, 180' },
};

interface ToastCardProps {
  toast: NotifierToast;
  onDismiss: (id: string) => void;
}

function ToastCard({ toast, onDismiss }: ToastCardProps) {
  const { Icon, rgb } = TYPE_META[toast.type];

  const handleClick = () => {
    window.afterterm.notifier.clickTab(toast.tabId);
    onDismiss(toast.id);
  };

  return (
    <div
      className="notif-card"
      style={{ '--notif-c': rgb } as React.CSSProperties}
      // Read by the harness (drive toasts): which project the toast is drawn for,
      // with the colour and icon it is drawn in.
      data-project={toast.projectId}
      data-color={toast.projectColor}
      data-icon={toast.projectIcon}
      // Which toast the pointer is on, for the expiry clock (toastExpiry.ts).
      data-toast-id={toast.id}
      onClick={handleClick}
    >
      <span className="notif-state">
        <Icon size={17} />
      </span>
      <div className="notif-body">
        <span className="notif-primary">{toast.primaryLabel}</span>
        <span className="notif-sub">
          {toast.secondaryLabel ? (
            <>
              <span className="notif-project">
                {isProjectIconId(toast.projectIcon)
                  ? <span style={{ color: toast.projectColor || 'var(--text3)', display: 'inline-flex' }}><ProjectIcon icon={toast.projectIcon} size={13} /></span>
                  : <IconFolder size={13} style={{ color: toast.projectColor || 'var(--text3)' }} />}
                <span className="notif-project-name">{toast.secondaryLabel}</span>
              </span>
              <span className="notif-message">{`· ${toast.message}`}</span>
            </>
          ) : (
            toast.message
          )}
        </span>
      </div>
      <span className="notif-end">
        {toast.type === 'background' && (
          <span className="si bg notif-running"><IconHourglass size={16} /></span>
        )}
        <button
          className="notif-dismiss"
          onClick={e => { e.stopPropagation(); onDismiss(toast.id); }}
          title="Dismiss"
        >
          <IconX size={15} />
        </button>
      </span>
    </div>
  );
}

export function NotifierApp() {
  const [toasts, setToasts] = useState<NotifierToast[]>([]);
  // When each toast goes on its own (toastExpiry.ts): 5 seconds while the main
  // window is focused and the pointer is off the cards. The overlay starts hidden,
  // and main says when it is on screen (after asking Windows whether a full-screen
  // app is in front, AFT-72), so a toast's 5 seconds start only once it shows.
  const [clock, setClock] = useState<ToastClock>(() => initialToastClock(false, false));
  const clockRef = useRef(clock);
  clockRef.current = clock;
  const hoveredRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const ignoringRef = useRef(true);

  // Force transparent background, index.css sets body to #141414
  // Clear title so Windows 11 snap tooltip doesn't show "afterterm"
  useEffect(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    document.title = '';
  }, []);

  useEffect(() => {
    window.afterterm.notifier.onPush((toast) => {
      setToasts(prev => {
        const without = prev.filter(t => t.tabId !== toast.tabId);
        return [...without, toast];
      });
    });
    window.afterterm.notifier.onDismissTab((tabId) => {
      // The same array when the thread has no toast: every new array re-runs the
      // hide-when-empty effect below.
      setToasts(prev => prev.some(t => t.tabId === tabId) ? prev.filter(t => t.tabId !== tabId) : prev);
    });
    // A project edited while its toast is up: redraw with the new look.
    window.afterterm.notifier.onProjectUpdated((look) => {
      setToasts(prev => applyProjectLook(prev, look));
    });
  }, []);

  // Whether the main window is focused: asked once, then kept up to date by main.
  // An event that lands before the answer is newer, so the answer is dropped then.
  useEffect(() => {
    let heard = false;
    const apply = (focused: boolean) => setClock(c => setMainFocus(c, focused, Date.now()));
    window.afterterm.notifier.onMainFocus((focused) => { heard = true; apply(focused); });
    window.afterterm.notifier.mainFocused().then((focused) => { if (!heard) apply(focused); });
    // On screen or not (main hides the overlay while a full-screen app or a
    // presentation is in front). A hidden overlay has nothing under the pointer,
    // and main turned its mouse off with it, so both are forgotten here too.
    window.afterterm.notifier.onOnScreen((onScreen) => {
      const now = Date.now();
      if (!onScreen) {
        hoveredRef.current = null;
        ignoringRef.current = true;
        setClock(c => setOnScreen(setHoveredToast(c, null, now), false, now));
      } else {
        setClock(c => setOnScreen(c, true, now));
      }
    });
    // For the agent harness, whose window never has real focus: read the clock,
    // and play a focus change as if main had sent it.
    const win = window as unknown as { __afterterm?: Record<string, unknown> };
    win.__afterterm = {
      ...(win.__afterterm ?? {}),
      toastClock: () => ({ ...clockRef.current, now: Date.now() }),
      mainFocus: (focused: boolean) => apply(!!focused),
    };
  }, []);

  // Every toast that arrives starts its clock, every toast that goes leaves it.
  useEffect(() => {
    setClock(c => syncToasts(c, toasts.map(t => t.id), Date.now()));
  }, [toasts]);

  // One timer, to the soonest deadline. It judges at the deadline itself even if
  // it fires a little early, so the toast it was set for always goes. Expiry only
  // takes the toast off the overlay: the thread keeps its state in the main
  // window (no notify:dismiss-tab).
  useEffect(() => {
    const due = nextDeadline(clock);
    if (due === null) return;
    const timer = setTimeout(() => {
      const gone = new Set(expiredToasts(clock, Math.max(Date.now(), due)));
      setToasts(prev => prev.some(t => gone.has(t.id)) ? prev.filter(t => !gone.has(t.id)) : prev);
    }, Math.max(0, due - Date.now()));
    return () => clearTimeout(timer);
  }, [clock]);

  // Report the toast stack's exact pixel height to main so the window can size
  // itself to fit. ResizeObserver catches every change, toasts added/removed,
  // text reflow, async font load, keeping the window flush with its content.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const report = () => window.afterterm.notifier.resize(el.getBoundingClientRect().height);
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Hide the window when there are no toasts (nothing to show, nothing for DWM to
  // paint a bar over). Showing is triggered from main (showInactive) on push.
  // Runs on every new list, not on the count: main shows the window on every
  // push, and a push and a dismiss for the same thread that land in one render
  // leave the count at 0, which would leave the window shown and empty.
  useEffect(() => {
    if (toasts.length === 0) window.afterterm.notifier.hide();
  }, [toasts]);

  // Per-region click-through: the window starts mouse-transparent (forward:true),
  // so we still receive move events. Flip interactivity on only while the cursor
  // is over an actual toast card, everywhere else, clicks pass to the app behind.
  useEffect(() => {
    const setIgnore = (ignore: boolean) => {
      if (ignoringRef.current === ignore) return;
      ignoringRef.current = ignore;
      window.afterterm.notifier.setIgnoreMouse(ignore);
    };
    // The card under the pointer also pauses the expiry clock.
    const setHovered = (id: string | null) => {
      if (hoveredRef.current === id) return;
      hoveredRef.current = id;
      setClock(c => setHoveredToast(c, id, Date.now()));
    };
    const onMove = (e: MouseEvent) => {
      const card = (e.target as HTMLElement | null)?.closest?.('.notif-card') as HTMLElement | null | undefined;
      setIgnore(!card);
      setHovered(card?.dataset.toastId ?? null);
    };
    const onLeave = () => {
      setIgnore(true);
      setHovered(null);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <div className="notifier-root" ref={rootRef}>
      {toasts.map(t => (
        <ToastCard key={t.id} toast={t} onDismiss={dismiss} />
      ))}
    </div>
  );
}
