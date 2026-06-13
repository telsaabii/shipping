# Journey Section Redesign — "Nocturne Chart"

**Date:** 2026-06-13
**Status:** Approved, implementing
**Scope:** The `Journey` section only (`components/sections/journey/`).

## Problem

The Journey section ("From pickup to final delivery — one connected journey.") works
mechanically but reads as a generic B2B template: light cream background, flat lucide
line-icons, polite spacing. Nothing makes a visitor stop. Goal: an award-worthy,
"wow" treatment without throwing away the sound scroll-scrub scaffold.

## Concept

A dark, cinematic **navigator's chart at dusk**. The cargo route blazes across a faint
nautical-chart substrate; a mode-aware marker (ship / plane / truck) rides the route as
the user scrolls; each time it **arrives at a step**, the chart pulses with a ripple —
sonar-blue for steps 1–4, building to a **gold burst** when the cargo is *Delivered*.

The direction is a deliberate fusion of two explored moods: the **living glow / motion**
of a flight-tracker (foreground) layered on the **worldly context** of a sea-chart
(background). The two occupy different visual layers, so layering creates depth rather
than conflict.

## What stays (unchanged contracts)

- Pinned **scroll-scrub** on desktop + `prefers-reduced-motion: no-preference`;
  **static stack** on mobile / reduced-motion. Mirrors the Hero's `canUse3D` contract.
- `journeyFrame()` as the single source of scroll-derived state.
- Route path (`ROUTE_PATH_D`), traveling marker, station nodes, crossfading step cards,
  GSAP `ScrollTrigger`.
- Config-driven copy / steps / freight modes. No config **schema** changes.

## What changes — five layers, back to front

1. **Background → nocturne.** Section `bg` flips from `--cream-50` to a radial navy
   gradient (`#143150 → #0a1d34 → #050d1a`); body text inverts to light. Carries most
   of the impact on its own.
2. **Chart substrate (new, static).** `<ChartSubstrate>` SVG behind the route: faint
   dashed lat/long grid, two contour-ring clusters, a small compass rose. Pure
   decoration, `aria-hidden`, negligible runtime cost.
3. **Route + marker → glowing.** Existing faint route + sky trail gain an
   `feGaussianBlur` glow filter. Station nodes restyle to gold index dots. The marker is
   a glowing comet-bezel that still swaps its glyph per leg via the existing `glyphRefs`
   opacity logic.
4. **Arrival ripple (new — the signature beat).** Concentric rings expand + fade from a
   node the instant the marker parks on it. Sonar (sky-blue) for steps 0–3; the final
   *Delivered* node fires a larger **gold burst** plus a brief chart-wide brightening.
5. **Icons → instrument bezels.** `<IconBezel>` wraps existing lucide glyphs in a
   circular gauge ring with a gold index tick at 12 o'clock. Active step's bezel lights
   gold. Used in both desktop step cards and the mobile timeline. One reusable
   component — no per-icon custom art.

## New logic: arrival detection

The ripple must fire when the marker **parks** on a node, not mid-travel. Today
`journeyFrame()` flips `activeStep` halfway through a leg (`e >= 0.5`), which is too
early. Add one field to the pure function:

```ts
phase: 'dwell' | 'travel'   // 'dwell' === marker parked on activeStep's node
```

The component keeps a `prevDwellStep` ref; when `phase` rises into `'dwell'` at a new
step index, it fires that step's ripple. Truthful "arrived → pulse," fully unit-testable
without a DOM. `activeStep` / `stepOpacity` keep their current behavior for node
highlighting and card crossfades.

## Ripple implementation

Two pre-rendered ring `<circle>`s + one node-flare live invisible in the SVG. On
arrival, a short GSAP timeline sets their center to the node's `getPointAtLength()`
coords and animates `r` + `opacity`. Steps 0–3 → sky rings; final step → gold rings,
larger radius, plus a full-stage gold overlay flashed to ~8% and back. One-shot and
scrub-independent, so fast scrolling cannot smear it.

## File plan

| File | Change |
|---|---|
| `components/sections/journey/Journey.tsx` | Dark bg, glow filter defs, mount substrate + ripple, arrival-edge detection, bezel wiring, dark-glass cards |
| `components/sections/journey/ChartSubstrate.tsx` | **New** — static grid + contours + compass, `aria-hidden` |
| `components/sections/journey/IconBezel.tsx` | **New** — gauge-ring wrapper, `active` prop lights gold |
| `components/sections/journey/Ripple.tsx` | **New** — ripple elements + `fire(x, y, variant)` imperative handle |
| `lib/journeyProgress.ts` | Add `phase` field |
| `lib/journeyProgress.test.ts` | Cover `phase` dwell/travel boundaries |
| `components/sections/journey/Journey.test.tsx` | Assert substrate + bezels render; static stack still semantic |

No changes to `config/types.ts` schema; reuse existing theme tokens (`--gold-400`,
`--sky-500`, `--navy-900`, `--cream-50`).

## Responsive & accessibility

- **Mobile / reduced-motion:** static `<ol>` timeline stays — restyled dark with bezel
  nodes and a gold connector accent. No scrub, no ripple (motion-safe gated).
- Light text on navy clears WCAG AA. a11y tests keep skipping `color-contrast`
  (jsdom has no layout engine).
- All decorative SVG (substrate, ripple, route) is `aria-hidden`; the semantic step
  list is the accessibility baseline.

## Scope guardrails (YAGNI)

No real world-map geography, no WebGL, no new animation library, no config schema
growth. The substrate is a tasteful static SVG, not a data-driven map. The section is
**logo-free by choice** — the existing `logo.svg` is a shaded multi-tone mark that goes
muddy on dark; a dedicated dark knockout variant is out of scope here.
