# What afterterm can take from Linear's design video

Written 2026-12-03 for Linear issue AFT-147, from Enrico Tartarotti's "Behind The Scenes Of
Linear's INSANE Design (w. Linear Team)" (YouTube, about 32 minutes, late November 2026,
https://youtu.be/icRjQePEa_A), an episode of his "Behind the Product" series. Aryan shared it
and asked what afterterm can take from it.

Nothing here is decided or scheduled. The document has three parts: what the video says and
shows, section by section with timestamps; what afterterm already does in the same spirit;
and every idea afterterm could take, each checked against afterterm's code on this date, with
the files and values involved, the open issues it touches, and what Aryan has to decide.
Each idea he picks becomes its own issue, and each feature among them answers the analytics
question (`docs/analytics.md`) before its PR.

## How the video was read, and how far to trust it

The words come from the transcript Aryan pasted. What is on screen comes from Gemini watching
the video (YouTube blocks downloads from the cloud container, so no frames were taken; see
"How the video was watched" at the end). Gemini was asked four rounds of questions, by two
models, with questions that did not contain the answers.

- **Trust:** the text visible on screen when two answers quote it the same way, the layout,
  and what happens in which order.
- **Do not trust:** durations of fast animations (Gemini looks at about one frame a second),
  colours that the answers disagree on, and anything marked "unsure" below.

## The video, section by section

The first 35 seconds are a cold open of clips used later.

### Linear decides how the work is done (02:05 to 07:54)

Linear's first principle: it is not a tool that records your work, it is a tool that tells
you how work should be done.

- **Due dates are hidden in a submenu** (02:36). Many users ask for them; Linear thinks dates
  on everything is a bad way to prioritise, so the field exists but stays out of sight unless
  set. On screen: an issue's context menu, `Due date ▶`, opening a flyout with `Custom...`,
  `Tomorrow`, `End of this week`, `In one week` and `End of cycle`, each with its date.
- **One person responsible** for every issue, project and initiative (03:08). Multiple
  assignees are refused on purpose.
- **Project updates are small** (03:31). The box under the `Comment` and `Update` tabs says
  "Write a project update...", is comment-sized, and has no template, so people write a few
  lines and only what the system cannot work out itself. A **health picker** (`On track`
  green, `At risk` yellow, `Off track` red) lets a manager scan hundreds of projects for the
  ones that need attention.
- **The box decides the writing** (04:58). An email box invites an essay, a message box a
  line.
- **Ship it good, not on the date** (05:24): "Nobody's really waiting for new features out
  there. They are waiting for good features."
- **Built for the person doing the work, not the manager** (05:46). Old trackers were built
  for the manager so everyone could report into them; Linear's old tagline was "the issue
  tracker you will enjoy using".
- **Talk to customers, but keep a point of view** (06:41). Anyone can generate a tracker in
  two minutes now. What makes a work tool is an opinion about what it is for and how it
  behaves: a habit tracker can be playful, with sounds and a growing map; Linear cannot.

### Fun that sends you back to work (08:20 to 08:45)

Clear an inbox of more than five items and Snake appears: a small grid in a card, `Score: 0`,
and on losing "Brief but brave." with a `Back to work` button. It is hard on purpose, "so you
lose quickly and you can get back to work".

### The small details (09:00 to 14:56)

- **The submenu safe triangle** (09:00, also 00:10). Moving the pointer diagonally towards a
  submenu crosses other rows, which would close it. A triangle from the pointer to the
  submenu's two near corners keeps it open while the pointer travels inside it. The video
  draws the triangle in translucent red to explain it; the real one is invisible. "There are
  hundreds, thousands of these small things."
- **Menus grow out of what opened them** (09:20). "A lot of products make this mistake":
  Linear's menus start small and faded at the corner nearest their trigger and grow from
  there. A menu that opens down and right grows down and right; one that opens up from a
  bottom-left button grows up and right. One answer says closing reverses it. Submenus open
  beside their parent row; whether there is a pause before one opens is unsure (two answers
  disagree). Menus show shortcuts right-aligned in grey, written like `P then M` and
  `Ctrl S`.
- **The sidebar toggle shows its state** (09:50). The icon is a rectangle with a vertical
  line near its left side when the sidebar is open, and a plain rectangle when it is closed;
  the line moves as it changes.
- **Your own teams' chevrons are brighter** (10:00) than other teams'.
- **The sidebar's edge explains itself** (10:10). Hovering the edge shows a small pill-shaped
  grip on the line and a two-line tooltip, `Drag to resize` / `Click to collapse`. A click
  collapses the sidebar. The presenter's reaction: "I'm going to steal this one."
- **The label picker** (10:30 to 11:20), the moment the presenter says quality "clicked" for
  him:
  - it opens with its filter box focused (`Change or add labels...`); arrows move the
    highlight, a dark grey row fill;
  - selected labels sit in a group at the top, above a divider, each checkbox filled in the
    label's colour;
  - **ticking a label leaves it where it is**, so a mistake can be undone without hunting for
    it. Only when the picker is opened again do newly ticked labels join the top group, and
    unticking works the same way in reverse.
- **Tooltips on everything** (11:40). Dark grey pills, no arrow, with the shortcut after the
  label in plain text (`Go to drafts  G then D`). **The first one waits about a second; the
  next ones show at once** as the pointer moves along a row, "because your intent is to look
  into the options", as in the operating system. Delays differ by element: an icon whose
  meaning you need "right away" gets a quick tooltip, a sidebar you use every day a slow one.
- **A line count that explains itself** (12:24). Hovering `+158 -6` shows `Implementation
  +158 -6`, `Tests +8 -4`, `Total +166 -10` and a last line `Click to show ... line counts`
  (the two answers disagree on the word in the middle).
- **A list becomes issues** (12:38). In a new document, select a three-item bullet list and
  choose "Convert list to issues" from the floating toolbar: each bullet becomes a linked
  issue in place, and a toast says `3 issues created`.
- **Why it matters** (13:12 to 14:56). An hour spent on one animation, repeated across
  thousands of things, means each user notices a few and feels that "someone thought about
  this action for me". A small fix counts as much as a big feature: "if the base of your
  product doesn't work every day, why are you building new stuff?" People stay for the
  details.

### Speed (14:56 to 17:22)

Linear has no loading screens. It keeps the whole workspace on your machine, and a sync engine
sends changes to the server in the background; the founder built the sync engine first,
before anything else. "If you had a pen and the ink came a second after you drew, it would be
near impossible to use." A few sound building blocks (one data layer, keyboard actions
everywhere) are what make the product feel cohesive, as much as the thousands of details.

### Animate only with a purpose (17:22 to 18:13)

Animation must serve a purpose. Dragging an issue into a status animates: the card lifts with
a shadow, the target gets an outline and a tint, and the card settles in on release, because
you need to see where it went. Almost nothing else animates: "if you put animation
everywhere, the UI is becoming like a Christmas tree."

### Themes from three values (18:13 to 18:52)

A custom theme is `Accent` and `Background` (a hex field and a swatch each) and a `Contrast`
slider. Presets: `System preference`, `Light`, `Pure Light`, `Dark`, `Magic Blue`,
`Classic Dark`, `Custom`. About 80 to 90 colours are worked out from those three values by
maths. Before, every theme needed 98 values set by hand. The aim: let people make it
personal without being able to make it ugly.

### Sponsor (19:02 to 21:18)

Wispr Flow. One point carries over: they did not build the live word-by-word display users
asked for, because a wrong word on screen makes you stop and fix it, and that decision became
a 700 ms budget for the engineers.

### How they work (21:18 to 24:46)

- They build for themselves. Early Linear had only the features the team needed to build
  Linear, starting with issues and projects.
- **A weekly quality session** for about two years: every engineer ships one quality fix. At
  first the fixes were hard to find.
- Anyone in the company can push a change through with enough conviction. Early internal
  feedback was so heavy they gave it its own Slack channel.

### Agents (24:46 to 32:33)

- **Where agents live** (25:10). They tried a button bottom-left, where there is little UI.
  They tried an `Agents` section in the sidebar, one row per session with a coloured status
  dot, "waiting for your input", "done" or "in progress" (the three answers disagree on the
  dots' colours, so they are not recorded). They shipped a bar of tabs at the bottom of the
  window, one tab per agent chat with its title, and an `Agent` control to add one.
- **Agent edits are shown, with a way back** (26:19). A card headed `Made some changes`,
  with the document's name, a one-sentence summary of what was done, a `Show changes` switch
  that shows the edit as an inline diff, and `Undo`. Also: queued messages, suggestions, and a
  welcome that proposes the next piece of work.
- **Code review** (27:02 to 32:20). Five real directions were built and used before one was
  chosen. The one that stuck came from a hackathon: **Guides**, a cheap model grouping a
  change into ordered sections that tell its story, each with a heading, a short summary and
  the code that matters. It sits as a `Guide` tab beside `Activity` and `Diff`. A reviewer
  goes from the original intent to the change without translating code back into intent
  ("the double translation"). Beside the total, an approximate **meaningful line count**,
  `≈ +232 -17`, leaves out tests, generated files and lockfiles; hovering it shows
  `Meaningful code +232 -17` and `Total +653 -17`, so a big-looking change is not put off
  for later.
- "You get to the quality by the sheer amount of exploration."

## What afterterm already does

- **Agents in the sidebar, each with its state.** Linear explored this and shipped tabs; it is
  afterterm's whole model (projects and threads, `threadState` in `threadView.ts`, the rail
  showing only projects with something waiting).
- **Nothing moves because it was used.** The label picker's rule is the panel's rule since
  2026-11-01 (`enteringRecent` and `moveGroupsToTop` in `attention.ts`).
- **Pickers open ready to type.** The new thread chooser and the search palette focus their
  filter and move with the arrow keys (`NewThreadChooser/index.tsx`,
  `SearchPalette/index.tsx`).
- **Opinions in loops.** One remembered chat per loop, rotting after five days, a short status
  note: the same spirit as one owner, small updates and the health picker.
- **Tooltips on almost everything** through `data-tip` (`components/Tooltip.tsx`).
- **Local data, almost no loading screens,** and afterterm is built inside afterterm every
  day, which is how Linear finds its small things.

## What afterterm could take

Ordered from smallest to largest. "Today" is the code on `main` on 2026-12-03.

### 1. Tooltips: instant after the first, and a delay that fits the element

- **Linear:** the first tooltip waits about a second; moving to the next element shows its
  tooltip at once. Unfamiliar icons get a quick tooltip, rows you use all day a slow one.
  Shortcuts follow the label in plain text.
- **Today:** one delay for every tooltip, `SHOW_DELAY_MS = 350` in
  `components/Tooltip.tsx:12`, and no memory of a tooltip just shown. Shortcuts are written
  two ways: `Loops  Ctrl+Shift+L` (`Header/index.tsx:76`) and `Usage (Ctrl+Shift+U)`
  (`Rail/index.tsx:198`).
- **Build:** after a tooltip hides, keep a short "warm" window; a new target hovered inside it
  shows its tooltip with no delay. Let an element ask for its own delay (for example a
  `data-tip-delay="quick"` attribute) for the rail's tiles and badges, whose meaning is not
  obvious (AFT-28).
- **Decide:** how shortcuts are written in tooltips; this is AFT-114, which waits for the
  written design system.
- **Touches:** AFT-114, AFT-28.

### 2. Menus grow from their trigger, and close too

- **Linear:** a menu starts small and faded at the corner nearest what opened it and grows
  from there, in whatever direction it opens; it shrinks back when it closes.
- **Today:** every menu uses `popin` (`theme.css:139`: from `scale(.96) translateY(-4px)` and
  opacity 0, in `--fast` 140 ms with `--ease`) from a fixed `transform-origin: top left`
  (`Menu.css:13`). `Menu.tsx` pushes a menu back inside the window when it would overflow, so
  a menu opened near the right or bottom edge grows from the wrong corner and drops downward
  even when it sits above the pointer. Menus vanish with no closing animation. The loops menu
  (`Loops/LoopMenu.tsx`) flips submenus left with the same fixed origin.
- **Build:** after placing the menu, set its transform origin to the corner nearest the point
  it was opened from, and slide from that side; play the same animation backwards, quicker,
  on close.
- **Touches:** AFT-84 (asks for an open and close animation), AFT-134 (the menus' redesign).

### 3. Submenus beside their parent, with a safe triangle

- **Linear:** submenus open beside their row on hover; a triangle from the pointer to the
  submenu's two near corners keeps one open while the pointer heads towards it.
- **Today:** the thread and project menus (`Menu.tsx`) replace their contents with the
  submenu and a back chevron. The loops menu opens submenus beside the row on
  `onMouseEnter` (`LoopMenu.tsx:72`) with no safe area, so a diagonal move to one of a
  submenu's lower items opens the rows it crosses instead.
- **Build:** AFT-84 already asks for submenus beside their parent. When that is built, add
  the triangle for every menu: while the pointer moves inside the triangle, hovering another
  row does not switch submenus; if it stops inside the triangle for a moment, the row under
  it wins.
- **Touches:** AFT-84, AFT-134.

### 4. The sidebar toggle shows whether the panel is open

- **Linear:** the icon shows the sidebar's line when open and a plain rectangle when closed,
  and the line moves between the two.
- **Today:** the rail's toggle (`Rail/index.tsx:90`) always draws `IconPanel`
  (`Icons.tsx:44`: a rounded rectangle and a line at x 9); only its tooltip changes between
  "Close sidebar" and "Open sidebar".
- **Build:** two states of the icon, with the inner line (or a filled panel area) sliding
  between them in `--med`. Off under reduced motion like every other animation.

### 5. The panel's edge explains itself

- **Linear:** a grip appears on the edge, a tooltip says `Drag to resize` / `Click to
  collapse`, and a click collapses the sidebar.
- **Today:** `.panel-resizer` (`SidePanel.css:58`) is a 10 px strip that shows a 2 px line at
  22% white on hover. A drag resizes, a double-click goes back to 264 px
  (`usePanelResize.ts:97`), a single click does nothing, and nothing tells you any of this.
- **Build:** a two-line tooltip beside the pointer, `Drag to resize` / `Double-click to
  reset`, and perhaps a small grip on the line.
- **Decide:** whether a click should hide the panel like Ctrl+Shift+B. If so, a press that
  never moves counts as a click, so a drag must start only after a few pixels, as the panel's
  own drag does (7 px).

### 6. An animation audit: does it show where something went?

- **Linear:** only what needs to show a movement animates.
- **Today, the animations that never stop:** `glow-need` (2.4 s) and `glow-ok` (2.8 s) make a
  waiting or finished thread row breathe (`SidePanel.css:579` and `583`); the hourglass flips
  every 3 s (`theme.css:243`); the spinner turns (`theme.css:252`); the usage card spins and
  shimmers while it reads (`UsageCard.css:54` and `80`). The spinner and the usage card show
  something is happening, which is a purpose. The breathing rows are the question.
- **Build:** go through every animation in the CSS once with that question, and list which
  ones stay.
- **Touches:** AFT-133 (how a thread that needs you looks in the sidebar), where the breathing
  rows belong.

### 7. Show what a chat changed, and how much matters

- **Linear:** a `Made some changes` card with a summary, `Show changes` and `Undo`; a
  meaningful line count beside the total; Guides that tell a change's story in sections.
- **Today:** the header's Files button (`components/FilesButton`) lists the files a chat
  changed: documents first, then code and pasted images, folded to counts. It shows no line
  counts, no diff and no summary. `session-files.ts` reads the files' names and times from the
  transcript, not the size of each change.
- **Build, in steps:**
  1. A line count per file and in total, from the Edit and Write tool calls already in the
     transcript, with a meaningful count that leaves out tests, lockfiles and generated files.
     Files changed by shell commands (from the folder watch) have no count without running
     git, so they would show none.
  2. Later, a guide: a short story of the change, grouped by purpose. That needs a model call.
- **Decide:** whether afterterm calls a model for summaries at all (cost, privacy, which
  provider). The count needs none.

### 8. A list becomes loops

- **Linear:** select a bullet list, Convert list to issues, a toast `3 issues created`.
- **Today:** `afterterm loops new` takes `--parent <id>` (`loops-cli.ts:53`), so sub-loops can
  already be made one at a time from a chat. There is no way to make several from a list.
- **Build:** select lines in a terminal (or paste them into the loops card) and make one loop,
  or one sub-loop, per line, then a toast saying how many.
- **Decide:** where it lives. A right-click with a selection copies today (Windows QuickEdit
  style, kept on purpose), so a terminal menu would change that; the loops card may be the
  better place. AFT-140 (a menu for website links) is the nearest open work on terminal menus.

### 9. The pen test, for typing

- **Linear:** "If the ink came a second after you drew, it would be near impossible to use."
  Speed is the first thing they built.
- **Today:** typing into Claude Code inside afterterm lags (CLAUDE.md, Known Limitations).
  AFT-141 dealt with dropped frames and the 15-second freeze, not with the time between a key
  and its echo.
- **Build:** first measure it: the time from a key press to its character on screen, in
  afterterm and in Windows Terminal, in a shell and in Claude Code. Then decide whether there
  is anything to fix.
- **Touches:** AFT-141.

### 10. A short bit of fun, that sends you back to work

- **Linear:** Snake after clearing the inbox, hard on purpose, ending with `Back to work`.
- **Today:** the mascot (AFT-116, `assets/mascot/`) is drawn and animated but not in the app.
  The loops tour has a cheer.
- **Build:** a brief appearance of the mascot when nothing is waiting any more (the moment
  the rail empties), gone in a second or two, never in the way.
- **Decide:** whether afterterm should have this at all.

### 11. One quality fix a week

- **Linear:** every engineer ships one quality fix a week; small fixes count as much as new
  features.
- **For afterterm:** a process, not code. Every round of work includes one small fix from
  Aryan's daily use, and a `Quality` label in Linear makes them easy to find.
- **Decide:** whether to adopt it.

### 12. Themes from three values

- **Linear:** accent, background and contrast; everything else is worked out by maths.
- **Today:** one dark theme of hand-set greys in `theme.css` (`--bg #212121`, `--pane
  #191919`, `--side #171717`, `--hover #2f2f2f`, `--hover2 #383838`, text from `#ececec` to
  `#5c5c5c`) and a few accents. Project colours are already worked out from any colour by
  `projectColour.ts`.
- **Build, only if wanted:** write the greys as steps from one background and one contrast
  value first. That makes a light theme or a custom one possible later, and gives the design
  system (AFT-136) its rules.
- **Decide:** whether afterterm should have themes.

### Not for afterterm

The sync engine and multiplayer, due dates, assignees, project health for managers, and a code
review screen of its own.

## How the video was watched

YouTube refuses anonymous downloads from cloud servers ("Sign in to confirm you're not a
bot"); it judges the address a request comes from, and no setting of the cloud environment
changes that address. So Gemini watched the video on Google's side instead:

- a Gemini API key (AI Studio, free tier) saved on Aryan's personal cloud environment as a
  network secret, which the proxy adds as `Authorization: Bearer` to requests to
  `generativelanguage.googleapis.com`; nobody in the session sees it;
- Gemini's OpenAI-compatible endpoint,
  `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, with the
  YouTube link sent as an `image_url` content part (`video_url` and `file` are refused, and
  the native endpoint refuses a key sent as a bearer token);
- the `watch-video` skill, which the environment's setup script writes into every new
  session (`~/.claude/skills/watch-video`).

Each call reads the whole video again, about 158,000 tokens for these 32 minutes. Seven calls
were made for this document and the skill's tests (about 1.1 million tokens), all on the free
tier, so nothing was charged. `gemini-2.5-*` models are closed to new keys, and the busiest models often answer 503;
`gemini-3.5-flash` and `gemini-3.5-flash-lite` did the work.
