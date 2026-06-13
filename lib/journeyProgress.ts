// Pure, DOM-free math for the scroll-driven shipping journey.
//
// The journey is a timeline of N stations connected by N-1 travel legs. As the
// section scrolls (progress 0→1) the marker DWELLS at each station — held still
// while its step card is fully legible — then TRAVELS to the next. Dwell-at-station
// pacing is what keeps the copy readable instead of perpetually mid-crossfade.
//
// Mirrors lib/routes.ts: keep the math here, pure and unit-tested; the component
// just maps a scrubbed scroll progress onto getPointAtLength().

export interface JourneyFrame {
  /** 0..1 position along the route path (== fraction of total length). */
  markerT: number
  /** Index of the currently dominant step (for highlighting station nodes). */
  activeStep: number
  /** Per-step opacity, length === stepCount. Sums to ~1 during a crossfade. */
  stepOpacity: number[]
  /** 0..1 portion of the route that has been "travelled" (drives the trail). */
  routeProgress: number
  /**
   * 'dwell' === marker parked on activeStep's node; 'travel' === mid-leg between two.
   * A rising edge into 'dwell' at a new activeStep is the "arrived at station" signal
   * the component uses to fire the arrival ripple.
   */
  phase: 'dwell' | 'travel'
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
// smoothstep — eases travel so legs start/stop gently rather than linearly (robotic).
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * @param progress   scroll progress through the pinned section, 0..1
 * @param stepCount  number of stations (>= 1)
 * @param dwellRatio relative weight of a dwell segment vs a travel segment, 0..1.
 *                   Higher = longer readable holds, shorter transitions.
 */
export function journeyFrame(progress: number, stepCount: number, dwellRatio = 0.55): JourneyFrame {
  const n = Math.max(1, Math.floor(stepCount))
  if (n === 1) return { markerT: 0, activeStep: 0, stepOpacity: [1], routeProgress: 0, phase: 'dwell' }

  const dwellW = clamp01(dwellRatio)
  const travelW = 1 - dwellW
  // Segment list: dwell(0), travel(0→1), dwell(1), travel(1→2), …, dwell(n-1).
  const segs: { kind: 'dwell' | 'travel'; i: number; w: number }[] = []
  for (let i = 0; i < n; i++) {
    segs.push({ kind: 'dwell', i, w: dwellW })
    if (i < n - 1) segs.push({ kind: 'travel', i, w: travelW })
  }
  const total = segs.reduce((s, x) => s + x.w, 0)

  const target = clamp01(progress) * total
  let acc = 0
  let seg = segs[segs.length - 1]
  let local = 1
  for (let s = 0; s < segs.length; s++) {
    const cur = segs[s]
    if (target <= acc + cur.w || s === segs.length - 1) {
      seg = cur
      local = cur.w === 0 ? 1 : clamp01((target - acc) / cur.w)
      break
    }
    acc += cur.w
  }

  const stepOpacity = new Array(n).fill(0)
  let markerT: number
  let activeStep: number
  if (seg.kind === 'dwell') {
    markerT = seg.i / (n - 1)
    activeStep = seg.i
    stepOpacity[seg.i] = 1
  } else {
    const e = ease(local)
    markerT = (seg.i + e) / (n - 1)
    stepOpacity[seg.i] = 1 - e
    stepOpacity[seg.i + 1] = e
    activeStep = e < 0.5 ? seg.i : seg.i + 1
  }

  return { markerT, activeStep, stepOpacity, routeProgress: markerT, phase: seg.kind }
}
