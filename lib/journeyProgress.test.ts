import { describe, it, expect } from 'vitest'
import { journeyFrame } from './journeyProgress'

const N = 5

describe('journeyFrame', () => {
  it('starts parked at the first station', () => {
    const f = journeyFrame(0, N)
    expect(f.markerT).toBe(0)
    expect(f.activeStep).toBe(0)
    expect(f.stepOpacity[0]).toBe(1)
    expect(f.routeProgress).toBe(0)
  })

  it('ends parked at the last station', () => {
    const f = journeyFrame(1, N)
    expect(f.markerT).toBe(1)
    expect(f.activeStep).toBe(N - 1)
    expect(f.stepOpacity[N - 1]).toBe(1)
    expect(f.routeProgress).toBe(1)
  })

  it('clamps out-of-range progress', () => {
    expect(journeyFrame(-5, N).markerT).toBe(0)
    expect(journeyFrame(5, N).markerT).toBe(1)
  })

  it('keeps markerT monotonically non-decreasing across the scroll', () => {
    let prev = -1
    for (let p = 0; p <= 1.0001; p += 0.02) {
      const t = journeyFrame(p, N).markerT
      expect(t).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = t
    }
  })

  it('holds exactly one step fully visible while dwelling', () => {
    // First segment is a dwell on station 0; sample a point well inside it.
    const f = journeyFrame(0.02, N)
    expect(f.stepOpacity[0]).toBe(1)
    expect(f.stepOpacity.filter((o) => o === 1)).toHaveLength(1)
    expect(f.stepOpacity.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5)
  })

  it('crossfades two adjacent steps during a travel leg (opacities sum ~1)', () => {
    // Find a progress value that lands mid-travel: opacities split across two steps.
    let found = false
    for (let p = 0; p <= 1; p += 0.005) {
      const o = journeyFrame(p, N).stepOpacity
      const active = o.filter((v) => v > 0.001)
      if (active.length === 2) {
        expect(o.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5)
        found = true
        break
      }
    }
    expect(found).toBe(true)
  })

  it('parks the marker at exact station fractions when dwelling', () => {
    // Dwell on station 2 sits at markerT === 2/(N-1) === 0.5.
    // Locate it by scanning for a flat region at that value.
    const samples = Array.from({ length: 201 }, (_, k) => journeyFrame(k / 200, N).markerT)
    expect(samples.some((t) => Math.abs(t - 0.5) < 1e-6)).toBe(true)
  })

  it('handles the degenerate single-step case', () => {
    const f = journeyFrame(0.5, 1)
    expect(f.markerT).toBe(0)
    expect(f.stepOpacity).toEqual([1])
  })

  describe('phase (arrival detection)', () => {
    it('is "dwell" while parked at the first station', () => {
      expect(journeyFrame(0, N).phase).toBe('dwell')
      expect(journeyFrame(0.02, N).phase).toBe('dwell')
    })

    it('is "dwell" while parked at the last station', () => {
      expect(journeyFrame(1, N).phase).toBe('dwell')
    })

    it('is "dwell" in the degenerate single-step case', () => {
      expect(journeyFrame(0.5, 1).phase).toBe('dwell')
    })

    it('is "travel" mid-leg (when two steps are crossfading)', () => {
      let found = false
      for (let p = 0; p <= 1; p += 0.005) {
        const f = journeyFrame(p, N)
        const active = f.stepOpacity.filter((v) => v > 0.001)
        if (active.length === 2) {
          expect(f.phase).toBe('travel')
          found = true
          break
        }
      }
      expect(found).toBe(true)
    })

    it('reports dwell at every station exactly once as progress sweeps 0→1', () => {
      // Rising edges into a dwell at a new station — the ripple trigger contract.
      const arrivals: number[] = []
      let prev: { phase: string; step: number } | null = null
      for (let k = 0; k <= 1000; k++) {
        const f = journeyFrame(k / 1000, N)
        if (f.phase === 'dwell' && (prev?.phase !== 'dwell' || prev?.step !== f.activeStep)) {
          arrivals.push(f.activeStep)
        }
        prev = { phase: f.phase, step: f.activeStep }
      }
      expect(arrivals).toEqual([0, 1, 2, 3, 4])
    })

    it('keeps activeStep aligned with the dwelling station during a dwell', () => {
      // While dwelling, the marker sits exactly on activeStep's node fraction.
      for (let k = 0; k <= 1000; k++) {
        const f = journeyFrame(k / 1000, N)
        if (f.phase === 'dwell') {
          expect(f.markerT).toBeCloseTo(f.activeStep / (N - 1), 6)
        }
      }
    })
  })
})
