# Handoff: Meditate — "Dusk" (React Native / Expo)

## Overview
A minimal meditation timer. Three areas: **Setup** (choose length, sound, bells; start), **Session** (timer in progress → Complete), **Journal** (streak, totals, 16‑week heatmap, recent sessions, add a past session). Goal: calm, uncluttered, nothing to scroll before you start.

## About the design files
Files in `reference/` are **design references built in HTML** — prototypes that show intended look and behaviour, not production code. Recreate them in **React Native with Expo** (TypeScript) using idiomatic patterns. Suggested stack:
- Expo Router (two tabs + modal routes) or React Navigation
- `react-native-reanimated` + `@gorhom/bottom-sheet` (sheets), `react-native-svg` (timer ring, gradients)
- `@expo-google-fonts/outfit`
- `expo-av` / `expo-audio` (ambient loops, bells), `expo-keep-awake`, `expo-notifications` (end bell when backgrounded), `expo-haptics` (optional, light)
- Persistence: `@react-native-async-storage/async-storage` or `expo-sqlite`; state via Zustand or React context

To view the references, open `reference/Meditate v3 Dusk.dc.html` in a browser (keep `support.js` next to it). It's fully clickable. `reference/Dusk Design System.dc.html` is the visual token/component sheet.

## Fidelity
**High-fidelity.** Colors, type, spacing, radii and copy are final. Match pixel values from `DESIGN_SYSTEM.md` / `tokens/theme.ts`. Device frame and fake status bar in the prototype are not part of the app.

## Files
- `README.md` — this file: screens, behaviour, state
- `DESIGN_SYSTEM.md` — foundations, components, iconography, copy (read this first for styling)
- `tokens/theme.ts` — drop-in RN theme; `tokens/tokens.json`; `tokens/tokens.css`
- `reference/Meditate v3 Dusk.dc.html` + `support.js` — interactive prototype (logic class at the bottom of the file is a good behaviour reference)
- `reference/Dusk Design System.dc.html` — design system sheet
- `screenshots/` — every state at 390×844

---

## Screens

All screens: bg.base #14161F, side padding 24, safe-area aware. Designed at 390×844.

### 1. Setup (tab "Meditate") — `screenshots/01-setup.png`
Purpose: pick a length and go. Must **not scroll**.

Layout (column, top → bottom), background = setup radial gradient:
1. Top inset 18. Dateline `caption` ("Wednesday, 1 October"), then greeting `title` ("Good evening").
2. **Flexible centre** (flex 1, centred both axes): LengthStepper — "20" numeralXL + "min", `−` `+` pills 10 below.
3. SettingChip row, centred, gap 8, wraps; 26 below: `{sound}` → Sound sheet; `{bell} bell` → Bells sheet; `{settle-in}` → Bells sheet.
4. SectionLabel "Recent", then up to 4 RecentRows; 20 below.
5. Action row, gap 10: StarButton (58) + PrimaryButton `begin` "Begin" (flex 1, 58h, glow).
6. TabBar (84) fixed below; content bottom padding 100.

### 1a. Sound sheet — `screenshots/02-sound-sheet.png`
BottomSheet, title "Sound", 5 OptionRows (single select, immediate), "Done".

### 1b. Bells sheet — `screenshots/03-bells-sheet.png`
BottomSheet, title "Bells" (16 below), four SegmentedControls: Start bell, End bell, Interval bell, Settle-in time. "Done".

### 2. Session — `screenshots/04-session-settle.png`, `05-session-running.png`, `06-session-paused.png`
Tab bar hidden. Background = session gradient. Column, centred, gap 40, padding 0 30 60:
- TimerRing (300) with halo; centre shows countdown `m:ss` + phase.
- 56h control slot (always reserved so layout doesn't jump): when visible, SecondaryButton "Pause"/"Resume" 130w + PrimaryButton "Finish" 130w, gap 10, both 56h.
- Footer fixed 44 from bottom, centred 13/300 tertiary: "20 min · Rain · Bowl to close".

### 3. Complete — `screenshots/07-complete.png`
Session gradient. Centred column, gap 10, padding 0 36 80, text centred:
"12 days in a row" (phaseCaps, 14px, **amber**) → "Well done." (display) → "20 minutes logged" (pluralise: "1 minute logged" — the prototype doesn't) (16/300 secondary) → 30 gap → PrimaryButton large "See journal" (padding 0 32).

### 4. Journal (tab "Journal") — `screenshots/08-journal.png`
Flat bg, scrolls, padding 18 24 110.
1. Header row: "Journal" `title` · SecondaryButton small "+ Add session" (40h, padding 0 16, 14/300). 26 below.
2. StreakHeadline: "12" + "day streak"; "Longest 31 days" (8 above, 30 below).
3. StatTriple: Total "68h 40m", Sessions "184", Average "22 min"; 34 below.
4. Row: "Last 16 weeks" (labelCaps) ↔ "4.2 h this month" (13/300 secondary); 10 below → Heatmap → legend (12 top, 34 bottom).
5. "Recent sessions" label → 6 SessionRows.

### 4a. Add a past session — `screenshots/09-add-session.png`
BottomSheet (slides up — not a centred modal). Column gap 14. Grabber, "Add a past session", TextFields Date (date picker, max today), Minutes (numeric, 1–600, default "20"), Note (optional). Error line (danger 13px) if invalid. Button row gap 10, 6 top: SecondaryButton "Cancel" + PrimaryButton "Save", both flex 1, 54h.

---

## Interactions & behaviour

**Length stepper**
- `−`: `len > 10 ? len − 5 : len − 1`, min 1.
- `+`: `len >= 10 ? len + 5 : len + 1`, max 180.
- Long-press repeats (~150ms). Optional light haptic per step.

**Recents (max 4)**
- Tapping a row loads its full config (len, sound, start/end bell, interval, settle-in).
- The dot is amber when the row equals the current config (compare all six fields).
- **Begin** moves the current config to the top of recents (keeping its star), inserting it if new.
- When the list exceeds 4, remove the **last unstarred** item; if all starred, drop the last.
- **Star**: toggles star on the matching row; if the current config isn't in recents, insert it at top starred. Starred rows show ★.

**Sheets** — open from chips; edits apply immediately; "Done", scrim tap or swipe-down closes.

**Session**
- Begin → start with `elapsed = −settleIn` seconds (0/10/30). While `elapsed < 0` show `|elapsed|` and phase "Settle in". Start bell rings at `elapsed = 0`.
- Then show `total − elapsed` (ceil to seconds, `m:ss`) with phase "remaining"; "Paused" when paused.
- Ring progress = `clamp(elapsed / total, 0, 1)`.
- Interval bell every N min if set. End bell + finish at `elapsed ≥ total`.
- Controls hidden by default for a clean screen. Tap ring toggles them; while paused they stay visible.
- **Finish** ends early. Logged minutes = `max(1, round(max(0, elapsed) / 60))`.
- Ambient sound loops for the session; fade in 2 s at start, fade out 3 s at end.
- Keep screen awake. Must keep timing correctly in background/locked: compute from wall-clock start timestamp (not tick counts) and schedule a local notification with the end bell sound.

**Complete** — shows current streak (including today's session) and logged minutes. "See journal" → Journal tab.

**Journal stats**
- Current streak: consecutive days with ≥1 session ending today; if no session today, count from yesterday (so the streak isn't "broken" until the day is over).
- Longest streak across history.
- Total = sum of minutes (`{h}h {m}m`), Sessions = count, Average = round(total / count) min.
- This month = sum for current calendar month in hours, 1 decimal.
- Heatmap: 16 columns ending with the current week, Monday-first. Daily minutes → level 0 (0), 1 (≤10), 2 (≤20), 3 (≤40), 4 (>40). Future days transparent. Month abbreviation above the column containing the 1st.
- Recent sessions: 6 most recent, by date desc then insertion order desc.

**Add session validation**
- Date required and ≤ today → else "Choose a date on or before today."
- Minutes integer 1–600 → else "Enter a length between 1 and 600 minutes."
- On save: append `{date, min, note, manual: true}`, close, reset form (today, "20", "").

**Not in scope / not designed**: onboarding, settings, accounts/sync, editing or deleting sessions, light theme. Ask design before adding.

---

## State

```ts
type Bell = 'None' | 'Bowl' | 'Gong' | 'Chime';
type Config = {
  len: number;                                   // minutes, 1–180
  music: 'Silence' | 'Rain' | 'Forest' | 'Ocean' | 'Brown noise';
  start: Bell; end: Bell;
  interval: 'Off' | '5 min' | '10 min';
  warmup: 'None' | '10 s' | '30 s';
};
type Recent = Config & { star: boolean };
type Session = { id: string; date: string /* YYYY-MM-DD local */; min: number; music?: string; note?: string; manual?: boolean };
type Run = { cfg: Config; startedAt: number; pausedMs: number; pausedAt?: number; settleS: number; totalS: number; controls: boolean; done: boolean; logged?: number };

// persisted: cfg (last used), recents (≤4), sessions
// ephemeral: run, open sheet ('sound' | 'bells' | 'addSession' | null), add-session form + error
```
Defaults: `{len: 20, music: 'Rain', start: 'Bowl', end: 'Bowl', interval: 'Off', warmup: '10 s'}`.

Store sessions in local time date keys. Use dedicated IDs (the prototype uses array index).

---

## Design tokens
See `tokens/theme.ts` (authoritative for RN) and `DESIGN_SYSTEM.md` §1. Summary:
- Colors: base #14161F, raised #1B1E29, hover #1F2330, line #2C3040, text #ECE6DA / #8D8A84 / #6B6A72, accent #E6B477 (hover #EDC08A, pressed #D6A267), on-accent #14161F, danger #E88F7A, scrim rgba(5,6,10,.6), heat #232734 #3F3A36 #6E5840 #AE824F #E6B477.
- Type: Outfit 200/300/400/500; 150, 96, 68, 48, 26, 24, 18, 17, 16, 15, 14, 13, 12, 11.
- Spacing: 4, 6, 8, 10, 12, 14, 16, 18, 24, 30, 34, 40.
- Radius: pill, 28 (sheet), 24/20 (segmented), 16 (input), 3 (grabber).
- Shadow: only Begin — 0 8 30 rgba(230,180,119,.18).

## Assets
- Font: Outfit (Google Fonts, OFL).
- No images, logos or icon set. Glyphs: − + ★ ☆ ✓.
- **Audio not provided**: need loopable ambient tracks (Rain, Forest, Ocean, Brown noise) and bell one-shots (Bowl, Gong, Chime). Use placeholders and list them as TODO.
