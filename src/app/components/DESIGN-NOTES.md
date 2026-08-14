# DESIGN NOTES (R-31: one-line reasons for major visual decisions)

Declared direction (CONTRACT.md): civic public-service tool for low-literacy
households, independence-era visual language, dial ENERGY 2 / RHYTHM 2 /
MOTION 1. Light-only theme (contract R-21 reason on file).

## Color
- Deep green #01411C as primary: the independence green, reads as official
  and trustworthy to a Pakistani audience, and passes WCAG on off-white.
- Off-white #FAF9F6 page background: warm paper tone, not sterile white;
  keeps the palette from feeling like a generic SaaS shell.
- Gold #C9A227 accent ONLY as motif numeral, star, and focus ring on green:
  contrast is too low on white for text, so it is never used as body text.
- Status badge pairs are the contract's own WCAG-checked values; the badge
  is dot + label (a real status label, not a capsule, R-09).

## Type
- Inter for Latin UI: neutral and readable at small sizes for low-literacy
  users, loads fast, pairs quietly with the strong green.
- Noto Nastaliq Urdu for Urdu mode: the script of the audience, the identity
  itself; the toggle switches font + direction (RTL) together.

## Identity motif
- The "79" green chip with gold numeral + gold star: one compact lockup that
  carries the independence motif (gold on green passes contrast for large
  text). Used in hero, results header, and the star repeats in header/footer.
- Green/gold double rule under header and above footer: the motif line,
  framing every screen, zero illustration needed (R-22).

## Layout / rhythm
- Single page, three stages (hero, wizard, results) in client state: the
  whole product is one route, matching CONTRACT.md's "simplest possible".
- Hero centered and calm (ENERGY 2): one focal point, the CTA. The wizard
  screens are uniform (RHYTHM 2); results cards vary by status so the
  confirmed "eligible" cards stand out (R-14): gold left border + soft
  shadow as the elevation marker (R-12), likely/check stay flat and quiet.

## Components
- Option buttons are large (min 44px tap target, R-03) full-width cards with
  a selection dot: a radio-like mental model without custom keyboard
  handling, plain buttons keep Tab/Enter free.
- Progress bar fills as questions are answered: state feedback, not
  decoration; no animation beyond a 120ms border/background color change on
  hover/select (MOTION 1: hover/focus states only).
- Error state uses a functional red (#B3261E) outside the brand palette:
  status colors are allowed for status messaging, never for brand.

## Honesty (brief + R-17/R-38)
- Every scheme amount on a card comes from agent-03's schemes.json with an
  updated stamp; no fabricated figures. Total value sums only eligible/likely
  cards with real values, and is labeled "if all confirmed".
- Empty schemes list renders the empty state with a real next step (8171
  SMS), never fake data.
