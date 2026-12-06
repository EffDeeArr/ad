# Arberia Deathmatch style guide

The game's interface looks like a 90s anime cel: hand-cut paper cards, thick ink outlines, flat offset shadows, and a pixel font. Every screen uses the same pieces.

The look is defined in one place, `ui.js`:
- `UI_CSS` holds the tokens as CSS variables and the shared component classes.
- `UIK` gives the same tokens to code that draws on the canvas (the HUD, hit markers, glints).

When you add a screen or a HUD element, take its values from there. Don't type a new hex colour, radius, shadow or timing into a feature's own CSS. If something is missing, add a token to `ui.js` first.

## Tokens

### Colour

| Token | Use |
|---|---|
| `--ink` `#1a1424` | Outlines, text on paper, hard shadows |
| `--paper` / `--paper-2` / `--cream` | Card and button faces, light text on dark |
| `--plum` | Offset shadows under cards and buttons |
| `--plum-ink` | Secondary text and labels on paper |
| `--night` / `--night-2` | Dark panels |
| `--gold` / `--gold-deep` / `--gold-hi` | Primary actions, highlights, rare things |
| `--red` / `--red-hi` | Danger and damage; `--red-hi` is the kill marker |
| `--danger` / `--danger-ink` | Bad things in lists (monster mutations) |
| `--tier-1..3`, `--tier-N-ink` | ARAM Silver, Gold and Prismatic: edge colour and text colour |
| `--aram-1/2`, `--aram-ink`, `--aram-glow` | The ARAM banner and other "special mode" surfaces |

### Type
- **Font:** `--font` (DotGothic16, falling back to monospace). There is one font family, with no second display font.
- **Weight and case:** titles are bold and may be uppercase with letter spacing. Body text is regular.
- **Length:** in-game text stays short. A card's description is one line. Patch notes are one line per version.

### Corners

The corners are hand-cut, never perfectly round:
- `--r-card` for cards and panels, and `--r-card-sm` for small ones.
- `--r-btn` and `--r-btn-sm` for buttons (the wobbly pill).
- `--r-tag` (3px) for tags and chips.

### Shadows

Shadows are flat offsets and never blurred:
- `--sh-card` for cards and `--sh-panel` for big panels.
- `--sh-btn` for buttons, changing to `--sh-btn-press` while pressed.
- `--sh-ink`, `--sh-ink-md` and `--sh-ink-lg` for things on paper.

The only soft shadows are glows (`.ui-glow`), which are kept for special or rare items.

### Motion

| Token | Use |
|---|---|
| `--t-fast` (.12s) | Hover and press |
| `--t-med` (.25s) | Panels |
| `--t-slow` (.45s) | Entrances |
| `--ease-pop` | Things arriving: a small overshoot |
| `--ease-out` | Things leaving |

Every animation must respect `prefers-reduced-motion`.

### Spacing
Use `--gap-s`, `--gap-m` and `--gap-l` (1, 2 and 3 vmin).

## Components (in `UI_CSS`)

| Class | Use |
|---|---|
| `.ui-entry` | A list row with a coloured edge. Set `--entry` for the colour, or add `.bad` |
| `.ui-tag` | A small label. Set `--tag`, or add `.bad` |
| `.ui-row` | A centred row of buttons |
| `.ui-span` | Spans the whole grid row |
| `.ui-hot` + `.ui-glow` | A special-mode surface (like ARAM) |
| `.ui-in` | The standard entrance animation |

## Rules
1. **Paper on night:** light paper cards sit on dark, plum-tinted backgrounds. Text on paper is `--ink`.
2. **Rotation:** cards and buttons sit a degree or two off straight (`transform: rotate(...)`). They are never all at the same angle.
3. **One primary action per screen:** it is gold (`button.go`); everything else is paper.
4. **Canvas HUD:** use `UIK` colours. Text is the pixel font at 8px logical with a dark outline.
5. **Write it short:** a button says what it does in one or two words. Don't explain mechanics on the button.
6. **Classic UI:** the old plain panels (`UICL`) stay supported, but new features only need to look right in the anime style.
