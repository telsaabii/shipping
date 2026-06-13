'use client'
import { forwardRef, useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'

export type RippleVariant = 'sky' | 'gold'
export interface RippleHandle {
  /** Fire a ripple from (x, y) in the route SVG's viewBox coordinate space. */
  fire: (x: number, y: number, variant: RippleVariant) => void
}

// Sonar rings for the in-transit stations; a larger, warmer burst for "Delivered".
const TUNING: Record<RippleVariant, { stroke: string; flare: string; max: number }> = {
  sky: { stroke: 'var(--sky-500)', flare: 'var(--sky-300)', max: 95 },
  gold: { stroke: 'var(--gold-400)', flare: 'var(--gold-400)', max: 140 },
}

/**
 * Arrival ripple: two concentric rings expand and fade from a node the instant
 * the marker parks on it, plus a brief central flare. Rendered as a <g> inside
 * the route <svg> so its coordinates line up with getPointAtLength() exactly.
 *
 * One-shot and scrub-independent: each fire() kills the prior timeline, so fast
 * scrolling restarts the pulse cleanly instead of smearing half-played rings.
 */
export const Ripple = forwardRef<RippleHandle>(function Ripple(_props, ref) {
  const ring1 = useRef<SVGCircleElement>(null)
  const ring2 = useRef<SVGCircleElement>(null)
  const flare = useRef<SVGCircleElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)

  useImperativeHandle(ref, () => ({
    fire(x, y, variant) {
      const r1 = ring1.current
      const r2 = ring2.current
      const fl = flare.current
      if (!r1 || !r2 || !fl) return
      const t = TUNING[variant]

      tl.current?.kill()
      for (const el of [r1, r2, fl]) {
        gsap.set(el, { attr: { cx: x, cy: y }, stroke: t.stroke })
      }
      gsap.set(fl, { fill: t.flare })

      tl.current = gsap
        .timeline()
        .fromTo(r1, { attr: { r: 8 }, opacity: 0.7 }, { attr: { r: t.max }, opacity: 0, duration: 1.1, ease: 'power2.out' }, 0)
        .fromTo(r2, { attr: { r: 8 }, opacity: 0.55 }, { attr: { r: t.max * 0.72 }, opacity: 0, duration: 1.1, ease: 'power2.out' }, 0.08)
        .fromTo(fl, { attr: { r: 4 }, opacity: 0.9 }, { attr: { r: 16 }, opacity: 0, duration: 0.6, ease: 'power2.out' }, 0)
    },
  }))

  return (
    <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
      <circle ref={ring1} cx={-100} cy={-100} r={8} fill="none" strokeWidth={2} opacity={0} />
      <circle ref={ring2} cx={-100} cy={-100} r={8} fill="none" strokeWidth={1.5} opacity={0} />
      <circle ref={flare} cx={-100} cy={-100} r={4} stroke="none" opacity={0} />
    </g>
  )
})
