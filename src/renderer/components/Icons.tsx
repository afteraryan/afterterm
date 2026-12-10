// Icon set for the projects-and-threads redesign. Every path is copied verbatim
// from docs/mockups/afterterm-next.html (the symbol sheet), docs/mockups/state-icons.html
// (sheet A, "solid glyphs", final) and docs/mockups/toasts.html (hourglass, compacting, x).
// Each icon is a plain inline SVG using currentColor so it inherits the caller's color.
import React from 'react';
import { GroupColor, ProjectIconId } from './TabBar/types';
import { groupColors } from '../projectColour';
import type { EditorProduct } from '../../editors';

export interface IconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

function svgProps({ size = 16, className, style }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    'aria-hidden': true as const,
    className,
    style,
  };
}

export function IconHome(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function IconTerm(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m7 9 3 3-3 3M12 15h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconPanel(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 4v16" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IconPin(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M15 3h-6l1 2v5.5L7 13v2h4v6h2v-6h4v-2l-3-2.5V5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function IconPinOn(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M15 3h-6l1 2v5.5L7 13v2h4v6h2v-6h4v-2l-3-2.5V5z" fill="currentColor" />
    </svg>
  );
}

export function IconArrow(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The arrow between the two projects on a dragged thread's card
// (docs/mockups/sidebar-drag-and-drop.html).
export function IconArrowRight(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// General has no project: a dashed outline of the folder, in grey.
export function IconFolderNone(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M2.5 7A2 2 0 0 1 4.5 5h4.6l2 2h8.4a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconMore(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="6" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="18" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconChevR(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconChevL(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconChevD(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// IconChevD flipped vertically: the up-pointing half of the JumpButton pair
// (JumpButton/index.tsx), which needs an arrow drawn each way rather than one
// rotated in CSS, since rotation would also have to survive a future icon-size
// change untouched.
export function IconChevU(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The two heading collapse buttons (design-03's Pinned/Recent headings, Phase
// 8): a double chevron pointing in on IconCollapseAll, out on IconExpandAll.
// Paths verbatim from docs/mockups/design-03-shared.js's i-collapse-all and
// i-expand-all symbols.
export function IconCollapseAll(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m7 10 5-5 5 5M7 14l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconExpandAll(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m7 4 5 5 5-5M7 20l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Lucide's "pencil" (lucide-static 0.460.0, ISC licence: assets/LICENSE-Lucide.txt).
export function IconPencil(props: IconProps) {
  return (
    <svg {...svgProps(props)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m5.5 12.5 4 4 9-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconBell(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 3a6 6 0 0 0-6 6v3.6L4.4 15.5A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .8-1.5L18 12.6V9a6 6 0 0 0-6-6z" fill="currentColor" />
      <path d="M9.5 19a2.5 2.5 0 0 0 5 0z" fill="currentColor" />
    </svg>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M8.5 5.9c0-1.1 1.2-1.8 2.1-1.2l8.4 5.9c.9.6.9 1.9 0 2.5l-8.4 5.9c-.9.6-2.1 0-2.1-1.2z" fill="currentColor" />
    </svg>
  );
}

export function IconMoon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" fill="currentColor" />
    </svg>
  );
}

export function IconModel(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 3.5c.6 3.8 2.7 5.9 6.5 6.5-3.8.6-5.9 2.7-6.5 6.5-.6-3.8-2.7-5.9-6.5-6.5 3.8-.6 5.9-2.7 6.5-6.5zM18.5 14.5c.3 1.7 1.2 2.6 2.9 2.9-1.7.3-2.6 1.2-2.9 2.9-.3-1.7-1.2-2.6-2.9-2.9 1.7-.3 2.6-1.2 2.9-2.9z" fill="currentColor" />
    </svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconFolder(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M2.5 7A2 2 0 0 1 4.5 5h4.6l2 2h8.4a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="currentColor" />
      <path d="M2.5 9.5h19" stroke="rgba(0,0,0,.28)" strokeWidth="1.2" />
    </svg>
  );
}

export function IconFolderOpen(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M2.5 7A2 2 0 0 1 4.5 5h4.6l2 2h7.4a2 2 0 0 1 2 2v1.5H6.6a2 2 0 0 0-1.9 1.4L2.5 17z" fill="currentColor" fillOpacity=".72" />
      <path d="M2.6 18.2 5 11.9a1.5 1.5 0 0 1 1.4-1H22l-2.7 7.1a2 2 0 0 1-1.9 1.3H4.3a1.8 1.8 0 0 1-1.7-2.1z" fill="currentColor" />
    </svg>
  );
}

export function IconPage(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M2.5 7A2 2 0 0 1 4.5 5h4.6l2 2h8.4a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m10.6 10.35 2.9 2.9-2.9 2.9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconChat(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17H6.5A2.5 2.5 0 0 1 4 14.5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function IconShell(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m5 7 5 5-5 5M12 17h7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconBranch(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="6" cy="5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="6" cy="19" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="18" cy="8" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 7.2v9.6M18 10.2c0 3.3-3 4.3-6 4.8-2.6.4-6 1-6 1.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function IconWorktree(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 11.5v5M9 11.5c0 2.5 2.5 2.5 5.5 2.5M14.5 12v4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="9" cy="11.5" r="1.1" fill="currentColor" />
      <circle cx="14.5" cy="12" r="1.1" fill="currentColor" />
    </svg>
  );
}

// The usage button: a gauge, an arc with its needle (AFT-85, docs/mockups/usage-card.html).
export function IconGauge(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M3.8 17.2a8.5 8.5 0 1 1 16.4 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 17l3.6-4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconX(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

// Automatic updates (docs/mockups/update-shared.js): the download arrow on the
// notice and the Update available state, the circular arrow on Restart to update.
export function IconDownload(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconRestart(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The app logo as the About window draws it (the mockup's LOGO, the same
// geometry as assets/icon.ico).
export function AppLogo({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="1" y="1" width="62" height="62" rx="14" fill="#141414" stroke="#3a3a3a" />
      <circle cx="22" cy="17" r="3" fill="#2dd4bf" />
      <circle cx="32" cy="17" r="3" fill="#fb923c" />
      <circle cx="42" cy="17" r="3" fill="#a78bfa" />
      <path d="m17 27 16 9-16 9" fill="none" stroke="#ececec" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 33v12" stroke="#ececec" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function IconHourglass(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M6.5 3.5h11v2.2c0 1.6-.7 3.1-1.9 4.1L13.4 12l2.2 2.2a5.5 5.5 0 0 1 1.9 4.1v2.2h-11v-2.2c0-1.6.7-3.1 1.9-4.1L10.6 12 8.4 9.8A5.5 5.5 0 0 1 6.5 5.7z" fill="currentColor" />
    </svg>
  );
}

// The compacting icon: three lines pressing into one, with a chevron-down underneath.
// This is symbol "c2" in docs/mockups/toasts.html, not the "compact" symbol.
export function IconCompact(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="4" y="3.5" width="16" height="3.2" rx="1.6" fill="currentColor" fillOpacity=".45" />
      <rect x="4" y="8.4" width="16" height="3.2" rx="1.6" fill="currentColor" fillOpacity=".7" />
      <rect x="4" y="13.3" width="16" height="3.2" rx="1.6" fill="currentColor" />
      <path d="m9 19.5 3 2.5 3-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The Windows Explorer folder mark: copied verbatim from the mock's i-explorer
// symbol. Real product colours, so it reads at a glance next to a plain
// project folder icon.
export function IconExplorer(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M2 6.5A2 2 0 0 1 4 4.5h5.2l2 2H20a2 2 0 0 1 2 2V10H2z" fill="#D99A00" />
      <path d="M2 10h20v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="#FFCA3A" />
      <path d="M2 10h20v1.5H2z" fill="#FFE08A" />
    </svg>
  );
}

// The Files button and its list (docs/edited-files): paths copied verbatim from
// docs/mockups/edited-files-button.html, stroke 1.7 like the rest of that page.
const FILES_STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

// Two overlapping pages: the Files button.
export function IconFiles(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M9 3.5h5.5L19 8v9.5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z" {...FILES_STROKE} />
      <path d="M14 3.5V8h5M5 7.5v12a1 1 0 0 0 1 1h9" {...FILES_STROKE} />
    </svg>
  );
}

// A page with lines: a document row.
export function IconDoc(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M7 3.5h6.5L18 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z" {...FILES_STROKE} />
      <path d="M13 3.5V8h5M9 12.5h6M9 15.5h6" {...FILES_STROKE} />
    </svg>
  );
}

// Angle brackets: the Code row and a code file.
export function IconCode(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" {...FILES_STROKE} />
    </svg>
  );
}

// A picture frame: the pasted images row.
export function IconImage(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" {...FILES_STROKE} />
      <circle cx="9" cy="10" r="1.6" {...FILES_STROKE} />
      <path d="M20.5 16l-5-5-8 8.5" {...FILES_STROKE} />
    </svg>
  );
}

// The fold row's chevron, turned a quarter when open.
export function IconFoldChev(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M9 6l6 6-6 6" {...FILES_STROKE} />
    </svg>
  );
}

// VS Code's mark: copied verbatim from the mock's i-vscode symbol (its own
// 100x100 viewBox, not the shared 24x24 one the rest of this file uses).
export function IconVSCode({ size = 16, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={style}>
      <path d="M96.46 10.8 75.86.88c-2.39-1.15-5.24-.67-7.11 1.21L1.3 63.6c-1.82 1.65-1.81 4.51.01 6.15l5.51 5.01c1.49 1.35 3.73 1.45 5.33.24L93.38 13.38C96.1 11.31 100 13.26 100 16.68v-.24c0-2.41-1.38-4.6-3.54-5.64z" fill="#0065A9" />
      <path d="M96.46 89.2 75.86 99.12c-2.39 1.15-5.24.67-7.11-1.21L1.3 36.4c-1.82-1.65-1.81-4.51.01-6.15l5.51-5.01c1.49-1.35 3.73-1.45 5.33-.24l81.23 61.62C96.1 88.69 100 86.74 100 83.32v.24c0 2.41-1.38 4.6-3.54 5.64z" fill="#007ACC" />
      <path d="M75.86 99.13c-2.4 1.14-5.24.66-7.11-1.22 2.3 2.3 6.25.67 6.25-2.58V4.67c0-3.25-3.95-4.88-6.25-2.58 1.87-1.88 4.71-2.36 7.11-1.22l20.6 9.91C98.62 11.82 100 14.02 100 16.42v67.16c0 2.4-1.38 4.6-3.54 5.64l-20.6 9.91z" fill="#1F9CF0" />
    </svg>
  );
}

// VS Code Insiders: the same silhouette as VS Code, in the green palette
// Microsoft uses to tell the Insiders build apart from the stable one.
export function IconInsiders({ size = 16, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={style}>
      <path d="M96.46 10.8 75.86.88c-2.39-1.15-5.24-.67-7.11 1.21L1.3 63.6c-1.82 1.65-1.81 4.51.01 6.15l5.51 5.01c1.49 1.35 3.73 1.45 5.33.24L93.38 13.38C96.1 11.31 100 13.26 100 16.68v-.24c0-2.41-1.38-4.6-3.54-5.64z" fill="#0A5C36" />
      <path d="M96.46 89.2 75.86 99.12c-2.39 1.15-5.24.67-7.11-1.21L1.3 36.4c-1.82-1.65-1.81-4.51.01-6.15l5.51-5.01c1.49-1.35 3.73-1.45 5.33-.24l81.23 61.62C96.1 88.69 100 86.74 100 83.32v.24c0 2.41-1.38 4.6-3.54 5.64z" fill="#12854C" />
      <path d="M75.86 99.13c-2.4 1.14-5.24.66-7.11-1.22 2.3 2.3 6.25.67 6.25-2.58V4.67c0-3.25-3.95-4.88-6.25-2.58 1.87-1.88 4.71-2.36 7.11-1.22l20.6 9.91C98.62 11.82 100 14.02 100 16.42v67.16c0 2.4-1.38 4.6-3.54 5.64l-20.6 9.91z" fill="#34D399" />
    </svg>
  );
}

// Cursor: a faceted diamond mark on a black tile, echoing Cursor's monochrome
// cube logo (not a pixel copy, no official asset was available to trace).
export function IconCursor({ size = 16, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={style}>
      <rect width="100" height="100" rx="22" fill="#0d0d0d" />
      <path d="M50 12 86 32 50 52 14 32z" fill="#ffffff" />
      <path d="M14 32 50 52v36L14 68z" fill="#b7b7b7" />
      <path d="M86 32 50 52v36l36-20z" fill="#7a7a7a" />
    </svg>
  );
}

// Windsurf: a white sail on the product's teal-blue, echoing Windsurf's wave
// mark (not a pixel copy, no official asset was available to trace).
export function IconWindsurf({ size = 16, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={className} style={style}>
      <rect width="100" height="100" rx="22" fill="#0EA5E9" />
      <path d="M20 66c14-4 22-14 30-30 6 14 18 22 30 26-10 10-22 16-32 16-12 0-22-5-28-12z" fill="#ffffff" fillOpacity=".92" />
    </svg>
  );
}

// ─── Composed icon widgets ──────────────────────────────────────────────────

export interface FolderIconProps {
  color?: GroupColor;
  open?: boolean;
  size?: number;
  // The project's chosen icon (Group.icon). When set it replaces the folder
  // glyph, in the same colour (Aryan, 2026-09-19: the sidebar shows the picked
  // icon too, not only the rail tile). The open/closed state has no meaning
  // for it and is ignored.
  icon?: ProjectIconId;
}

// A project's folder glyph, coloured by its group colour, or var(--text3) for
// projectless (General) rows.
export function FolderIcon({ color, open, size = 18, icon }: FolderIconProps) {
  const tint = color ? groupColors(color).border : 'var(--text3)';
  return (
    <span className="fo" style={{ color: tint }} data-icon={icon ?? 'folder'}>
      {icon ? <ProjectIcon icon={icon} size={size} /> : open ? <IconFolderOpen size={size} /> : <IconFolder size={size} />}
    </span>
  );
}

export interface ProjectIconProps {
  icon: ProjectIconId;
  size?: number;
}

// A project's chosen glyph (design-03 decision 12): ten solid, filled icons at
// the folder's weight, picked in the New/Edit project dialog and shown on the
// rail tile in place of the folder. Paths copied verbatim from
// docs/mockups/design-03-final-sidebar.html's symbol sheet (i-book, i-bot,
// i-bulb, i-globe, i-pen, i-film, i-house, i-music, i-rocket); the mock's page
// has no i-bell symbol, so the bell glyph below is drawn at the same weight
// instead, matching IconBell's silhouette but filled solid like the rest of
// this set.
export function ProjectIcon({ icon, size = 20 }: ProjectIconProps) {
  return (
    <svg {...svgProps({ size })}>
      {icon === 'book' && (
        <>
          <path d="M3 5a2 2 0 0 1 2-2h5.5A2.5 2.5 0 0 1 13 5.5V20a2 2 0 0 0-2-2H3zM21 5a2 2 0 0 0-2-2h-5.5A2.5 2.5 0 0 0 11 5.5V20a2 2 0 0 1 2-2h8z" fill="currentColor" />
          <path d="M12 6v13" stroke="rgba(0,0,0,.3)" strokeWidth="1.4" />
        </>
      )}
      {icon === 'robot' && (
        <>
          <rect x="3" y="7" width="18" height="13" rx="4" fill="currentColor" />
          <path d="M12 7V4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="12" cy="3" r="1.6" fill="currentColor" />
          <circle cx="8.5" cy="13" r="1.7" fill="rgba(0,0,0,.35)" />
          <circle cx="15.5" cy="13" r="1.7" fill="rgba(0,0,0,.35)" />
        </>
      )}
      {icon === 'bulb' && (
        <>
          <path d="M12 2.5a6.5 6.5 0 0 0-4 11.6c.8.7 1.3 1.6 1.5 2.4h5c.2-.8.7-1.7 1.5-2.4A6.5 6.5 0 0 0 12 2.5z" fill="currentColor" />
          <path d="M9.5 18.5h5v1a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2z" fill="currentColor" />
        </>
      )}
      {icon === 'globe' && (
        <>
          <circle cx="12" cy="12" r="9.5" fill="currentColor" />
          <path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth="1.4" />
        </>
      )}
      {icon === 'pen' && (
        <>
          <path d="M3 21l1.2-4.6L15.5 5.1l3.4 3.4L7.6 19.8z" fill="currentColor" />
          <path d="M16.9 3.7a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8l-1 1-3.4-3.4z" fill="currentColor" />
        </>
      )}
      {icon === 'film' && (
        <>
          <rect x="2.5" y="4" width="19" height="16" rx="2.5" fill="currentColor" />
          <path d="M6 6.5v11M18 6.5v11" stroke="rgba(0,0,0,.35)" strokeWidth="2" strokeDasharray="2.2 2.2" strokeLinecap="round" />
        </>
      )}
      {icon === 'house' && (
        <path d="M12 3 2.5 11h2.7v9a1 1 0 0 0 1 1H10v-6h4v6h3.8a1 1 0 0 0 1-1v-9h2.7z" fill="currentColor" />
      )}
      {icon === 'music' && (
        <path d="M9 4.5 20 2.5v12.2a3.2 3.2 0 1 1-2-3V6.6l-7 1.3v9a3.2 3.2 0 1 1-2-3z" fill="currentColor" />
      )}
      {icon === 'bell' && (
        <path d="M12 2.5a6 6 0 0 0-6 6v4.2L4.3 16a1 1 0 0 0 .8 1.6h13.8a1 1 0 0 0 .8-1.6L18 12.7V8.5a6 6 0 0 0-6-6zM9.6 19.5a2.5 2.5 0 0 0 4.8 0z" fill="currentColor" />
      )}
      {icon === 'rocket' && (
        <>
          <path d="M14.5 3c3.5 0 6 2.5 6.5 6.5-2 4-5.5 7-9 8.5L8 14c1.5-3.5 4.5-9 6.5-11z" fill="currentColor" />
          <path d="M8 14 5 12.5c.8-2 2.4-3.2 4.5-3.5zM12 18l1.5 3c2-.3 3.2-1.9 3.5-4.5zM3.5 20.5c.4-2.2 1.4-3.6 3-4.2l1.7 1.7c-.6 1.6-2 2.6-4.7 2.5z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export interface EditorLogoProps {
  product: EditorProduct;
  size?: number;
}

// Picks the right real-colour editor logo for a detected EditorInfo.product.
// 'other' (a hand-picked editorPath afterterm could not identify) falls back
// to the plain terminal icon rather than guessing at a logo.
export function EditorLogo({ product, size = 16 }: EditorLogoProps) {
  switch (product) {
    case 'vscode': return <IconVSCode size={size} />;
    case 'vscode-insiders': return <IconInsiders size={size} />;
    case 'cursor': return <IconCursor size={size} />;
    case 'windsurf': return <IconWindsurf size={size} />;
    case 'other': return <IconTerm size={size} />;
  }
}

export interface SpinnerProps {
  size?: number;
}

// The theme's spinning-ring indicator (class .spin, keyframes rot, from theme.css).
export function Spinner({ size = 10 }: SpinnerProps) {
  return <span className="spin" style={{ width: size, height: size }} />;
}

// The thread state and kind unions live in threadView.ts (pure, unit-tested);
// re-exported here so components can import icons and types from one place.
export type { ThreadState, ThreadKind } from '../threadView';
import type { ThreadState, ThreadKind } from '../threadView';

export interface StateIconProps {
  state: ThreadState;
  size?: number;
  // Work still running behind a finished turn (doneWithBackground, AFT-149): the
  // hourglass goes before the check.
  background?: boolean;
}

// The single icon that drives the header chip, the right end of every thread
// row, the project page lists and the project counters. Sheet A ("solid
// glyphs") in docs/mockups/state-icons.html is final.
export function StateIcon({ state, size = 15, background = false }: StateIconProps) {
  if (background) {
    return (
      <span className="si-pair">
        <StateIcon state="background" size={size} />
        <StateIcon state={state} size={size} />
      </span>
    );
  }
  switch (state) {
    case 'needs-you':
    case 'unread':
      // Mark as unread reads with the same amber bell and breath as needs-you
      // (design-03 decision 5); data-state keeps its own value so the harness
      // and CSS can still tell the two apart.
      return (
        <span className="si need" data-state={state}>
          <IconBell size={size} />
        </span>
      );
    case 'compacting':
      // Phase 8: compacting gets its own icon rather than sharing the working
      // spinner, so a compacting chat reads apart from one still mid-turn.
      return (
        <span className="si compact" data-state="compacting">
          <IconCompact size={size} />
        </span>
      );
    case 'background':
      // The turn has ended with background tasks (or session crons) still
      // running: the hourglass the toast already uses, not the working
      // spinner, so a finished turn no longer reads as Claude still busy
      // (Aryan, 2026-09-25).
      return (
        <span className="si bg" data-state="background">
          <IconHourglass size={size} />
        </span>
      );
    case 'working':
      // Something is happening but there is nothing to act on: the grey spinner.
      return (
        <span data-state={state}>
          <Spinner size={size} />
        </span>
      );
    case 'running':
      return (
        <span className="si run" data-state={state}>
          <IconPlay size={size - 1} />
        </span>
      );
    case 'done':
      return (
        <span className="si ok" data-state={state}>
          <IconCheck size={size} />
        </span>
      );
    case 'asleep':
      return (
        <span className="si sleep" data-state={state}>
          <IconMoon size={size} />
        </span>
      );
    case 'quiet':
      return null;
  }
}

export interface KindIconProps {
  kind: ThreadKind;
  size?: number;
}

// The chat-bubble or shell-prompt glyph shown before a thread's name.
export function KindIcon({ kind, size = 15 }: KindIconProps) {
  return (
    <span className="ki">
      {kind === 'chat' ? <IconChat size={size} /> : <IconShell size={size} />}
    </span>
  );
}
