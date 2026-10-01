# Meditate · Dusk — Design System

Night blue, warm amber, thin type. One accent, one typeface, almost no icons. The app should feel like a dim room: low contrast surfaces, high contrast only where you act.

Token sources: `tokens/theme.ts` (React Native), `tokens/tokens.json` (platform-agnostic), `tokens/tokens.css` (web reference). Visual reference: `reference/Dusk Design System.dc.html` (open in a browser).

---

## 1. Visual foundations

### Color
| Token | Hex | Use |
|---|---|---|
| bg.base | #14161F | App background; input fill on sheets; segmented track |
| bg.raised | #1B1E29 | Bottom sheets |
| bg.hover | #1F2330 | Pressed/hover fill on outline controls; unselected recent dot |
| bg.glowSetup | #1C1F2B | Centre of setup radial gradient |
| bg.glowSession | #262434 | Centre of session/complete radial gradient |
| line.default | #2C3040 | 1px outline on secondary buttons, chips, stepper, inputs |
| line.subtle | #1F2330 | Row dividers on base |
| line.sheet | #262A38 | Row dividers inside sheets |
| line.track | #252936 | Timer ring/line track |
| line.grabber | #2F3345 | Sheet handle |
| line.dot | #3A3F52 | 1px ring around recent-row dot |
| text.primary | #ECE6DA | Body, numerals, active tab (warm off-white, never pure white) |
| text.secondary | #8D8A84 | Meta text, units, field labels, phase label |
| text.tertiary | #6B6A72 | Caps section labels, stat labels, inactive tab, run meta |
| text.onAccent | #14161F | Text on amber |
| accent | #E6B477 | Primary buttons, progress, streak numeral, ✓, ★ |
| accent.hover / pressed | #EDC08A / #D6A267 | Primary button states |
| danger | #E88F7A | Form validation text only |
| scrim | rgba(5,6,10,.6) | Behind bottom sheets |
| heat 0–4 | #232734 #3F3A36 #6E5840 #AE824F #E6B477 | Heatmap levels: 0, ≤10, ≤20, ≤40, >40 min that day |

Rules
- Amber is the only accent. One amber-filled button per screen.
- No pure white, no pure black.
- Accessibility: `text.tertiary` on `bg.base` is ~3.4:1. Use it only for non-essential labels (section caps, inactive tab). Anything the user must read uses `text.secondary` (~5.3:1) or above.

### Backgrounds
- **Setup**: radial gradient, ellipse 120%×60% at 50% 30%, #1C1F2B → #14161F at 70%.
- **Session & Complete**: radial gradient, 70%×45% at 50% 45%, #262434 → #14161F at 75%.
- **Journal, tab bar**: flat #14161F.
- **Timer halo**: circle inset 40px inside the 300px ring, rgba(230,180,119,.14) → transparent at 70%.
- In RN, draw radial gradients with `react-native-svg` (`<RadialGradient>`), absolutely filling the screen behind content.
- No imagery, illustrations, textures or noise.

### Type
Single family: **Outfit** (Google Fonts, `@expo-google-fonts/outfit`). Weights 200, 300, 400, 500 only.

| Style | Size / line-height | Weight | Tracking | Notes |
|---|---|---|---|---|
| numeralXL | 150 / 0.95 | 200 | −0.04em | Session length; tabular |
| numeralL | 96 / 0.95 | 200 | −0.04em | Streak; amber |
| timer | 68 / 1 | 200 | −0.02em | Countdown; tabular |
| display | 48 / 1.1 | 200 | 0 | "Well done." |
| title | 26 | 300 | 0 | Greeting, "Journal" |
| sheetTitle | 24 | 300 | 0 | Sheet headings; also stat values |
| unit | 18 | 300 | 0 | "min", "day streak" |
| buttonL | 17 | 500 | 0 | Begin |
| button | 16 | 500 (primary) / 400 (secondary) | 0 | |
| body | 16 | 400 | 0 | Option labels, inputs |
| bodyM | 15 | 400 | 0 | Recent length, tabs |
| bodyS | 14 | 300 | 0 | Meta, chips, session rows |
| caption | 13 | 400 | 0.06em | Dateline |
| phaseCaps | 13 | 400 | 0.14em | UPPERCASE — "SETTLE IN", "REMAINING", streak line on Complete |
| labelCaps | 12 | 400 | 0.12em | UPPERCASE — "RECENT", "LAST 16 WEEKS" |
| statLabel | 12 | 400 | 0.04em | Total / Sessions / Average |
| micro | 10–11 | 400 | 0 | Heatmap month labels, legend |

Numbers that change (length, timer) must use `fontVariant: ['tabular-nums']` so they don't jitter.

### Space & layout
- Screen side padding 24. Top inset under status bar 18. Bottom padding 100–110 to clear the tab bar.
- Scale (px): 4, 6, 8, 10, 12, 14, 16, 18, 24, 30, 34, 40.
- Setup is a **single non-scrolling screen**: header → flexible centre (length stepper, vertically centred) → chips → recents → action row.
- Journal scrolls; tab bar is fixed.
- Designed at 390×844 (iPhone 14/15). Respect safe areas; numeral sizes stay fixed, the flexible centre absorbs height differences.

### Shape
- Everything interactive is fully rounded (pill or circle).
- Radii: pill 999, sheet top corners 28, segmented track 24 / segment 20, inputs 16, grabber 3.
- No cards on Dusk. Groups are separated by space and 1px dividers, not containers.

### Borders, elevation, transparency
- 1px `line.default` outline is the secondary-control language.
- No drop shadows except the amber glow under Begin: 0 8px 30px rgba(230,180,119,.18).
- Depth = surface step (base → raised) + scrim. No blur.

### Motion
The prototype doesn't animate sheets; these are the intended values.
- Timer progress: continuous, linear (update ≥5×/s; prototype ticks every 200ms).
- Bottom sheet: slide up from off-screen, 320ms cubic-bezier(.2,.8,.2,1); dismiss 240ms cubic-bezier(.4,0,1,1). Scrim fades 200ms. Drag-down on grabber dismisses.
- Screen changes (Setup → Session → Complete → Journal): 400ms crossfade. No slides, no bounces, no springs with overshoot.
- Timer controls (Pause/Finish) fade in/out 200ms.
- Respect Reduce Motion: replace slides with fades.

### States
- Outline controls: pressed/hover fill `bg.hover`.
- Primary: hover #EDC08A, pressed #D6A267.
- Selected segment / option: amber fill (segment) or amber ✓ (list).
- Focus (keyboard/web): 2px outline `text.primary`, 2px offset.
- Disabled: not used in the design. If needed, 40% opacity.

---

## 2. Iconography
- No icon set. Only unicode glyphs, set in Outfit/system: `−` `+` (stepper), `★` / `☆` (star on / off), `✓` (selected option).
- Tabs are text-only ("Meditate", "Journal").
- No emoji anywhere.
- If an icon becomes necessary, use Lucide (`lucide-react-native`) at 1.5 stroke, `text.primary` color, 20–22px — and flag it to design.

---

## 3. Components

All sizes in px (RN dp). Hit targets ≥44.

**PrimaryButton** — amber fill, `text.onAccent`, weight 500, fully rounded.
- Sizes: `begin` 58h / 17px (with glow shadow), `large` 56h / 16px (timer Finish 130w, Complete), `sheet` 54h / 16px (Done, Save).
- States: pressed #D6A267.

**SecondaryButton** — transparent, 1px `line.default`, `text.primary`, weight 400, fully rounded. Same sizes. Pressed fill `bg.hover`.

**StarButton** — 58×58 circle, 1px `line.default`, glyph 20px. ★ amber when current setup is starred, ☆ `text.secondary` otherwise. a11y label "Star this configuration".

**LengthStepper** — numeralXL value + "min" (unit, 6px gap, baseline-aligned). Below (10px), two 52×44 outline pills with `−` / `+` (20px, weight 300), 8px apart. a11y labels "Shorter" / "Longer". Support long-press to repeat.

**SettingChip** — 38h, padding 0 16, 1px `line.default`, `chip` text. Shows the current value; tap opens the related sheet. Row is centred, wraps, 8px gap.

**SectionLabel** — `labelCaps`, 4px below to content.

**RecentRow** — 44h, bottom 1px `line.subtle`, gap 14. 10px dot (fill `accent` if matches current config else `bg.hover`, 1px `line.dot` ring) · length "20 min" 56w `bodyM` · meta `bodyS` secondary, single line ellipsized · optional ★ 13px amber. Whole row is pressable → loads config.

**TabBar** — 84h, fixed bottom, bg.base, padding 8 60 0, two text tabs 15px/400, padding 10 22. Active `text.primary`, inactive `text.tertiary`. Hidden during Session and Complete.

**BottomSheet** — bg.raised, top radius 28, padding 12 24 40 (+ safe-area bottom). Grabber 40×5, radius 3, `line.grabber`, centred, 18 below. Title `sheetTitle`. Content. Footer PrimaryButton `sheet` "Done" (14 top margin). Scrim behind; tap scrim to close.

**OptionRow** — 56h, full width, bottom 1px `line.sheet`, gap 12. Label `body` · note `bodyS` secondary flex 1 · ✓ 18px amber when selected.

**SegmentedControl** — label 13px secondary above (8 gap). Track: padding 4, gap 4, radius 24, bg.base. Segments flex 1, 40h, radius 20, 14px. Selected: amber fill + onAccent text; others transparent + primary text. Groups 16 apart.

**TextField** — label 13px secondary, 6 gap, input 50h, radius 16, 1px `line.default`, bg.base, padding 0 14, 16px primary. Placeholder `text.tertiary`. Dark keyboard appearance.

**TimerRing** — 300×300 box. Circle r=140 starting at 12 o'clock, clockwise. Track 1.5px `line.track`; progress 2px amber, round cap. Halo behind (see Backgrounds). Centre stack: `timer` numeral + 6px + `phaseCaps`. Whole ring is pressable (toggles controls). Alternative **TimerLine**: 2px bar 10px below the 300 box, same colors (setting `timerStyle`).

**StreakHeadline** — numeralL amber + "day streak" `unit` primary, baseline, gap 10. Below 8px: "Longest N days" `bodyS` secondary.

**StatTriple** — 3 equal columns, gap 10. Value 24/300, label `statLabel`.

**Heatmap** — 16 week columns, gap 5; each column = month label row (14h, `micro`, label only in the week containing the 1st) + 7 day dots 16×16, gap 5, Monday at top. Fill = heat level; future days transparent. Legend: "Less" · five 10px dots · "More", 11px tertiary, gap 5. Day dots expose accessibility label "1 Oct — 20 min" / "no sit".

**SessionRow** — 50h, bottom 1px `line.subtle`, gap 12. Date 90w 14px primary ("Wed 1 Oct") · what (sound or note) `bodyS` secondary, ellipsized · minutes "20 min" 14px primary.

---

## 4. Content & copy

**Voice**: quiet, plain, short. Speaks like a calm friend, not a coach. Second person implied, rarely stated. No exclamation marks, no emoji, no gamified hype ("Amazing!", "Crushing it"). Praise is one word and a full stop.

**Casing**: sentence case everywhere. UPPERCASE only via the caps text styles (section labels, phase). Units lowercase: "min", "h", "s".

**Numbers**: "20 min", "10 s settle-in", "68h 40m", "4.2 h this month". Dates "Wed 1 Oct" (rows), "Wednesday, 1 October" (dateline) — day-month order; localise with `Intl` in production.

**Separators**: middle dot with spaces ` · `. Arrow `→` for differing start/end bells ("Bowl → Gong").

**Exact strings**
- Setup: greeting "Good morning" (<12:00) / "Good afternoon" (<18:00) / "Good evening"; "min"; chips "{Sound}", "{Bell} bell" (or "{Start} → {End} bell", + " · every {5 min}" if interval), "{10 s} settle-in" / "No settle-in"; "Recent"; "Begin".
- Session: "Settle in" (during warm-up), "remaining", "Paused"; "Pause" / "Resume", "Finish"; footer "{20 min} · {Rain} · {Bowl} to close".
- Complete: "{12} days in a row", "Well done.", "{20} minutes logged", "See journal".
- Journal: "Journal", "+ Add session", "day streak", "Longest {n} days", "Total", "Sessions", "Average", "Last 16 weeks", "{4.2} h this month", "Less", "More", "Recent sessions".
- Sound sheet: "Sound"; Silence · Rain "steady, soft" · Forest "birds, wind" · Ocean "slow waves" · Brown noise "low hum"; "Done".
- Bells sheet: "Bells"; "Start bell" / "End bell": None, Bowl, Gong, Chime; "Interval bell": Off, 5 min, 10 min; "Settle-in time": None, 10 s, 30 s; "Done".
- Add session sheet: "Add a past session"; "Date", "Minutes", "Note" (placeholder "Optional"); "Cancel", "Save". Errors: "Choose a date on or before today." / "Enter a length between 1 and 600 minutes."
- Manual sessions show the note or "Added by hand" in the session row.
