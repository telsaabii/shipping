'use client'
import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
import { journeyFrame } from '@/lib/journeyProgress'
import { ChartSubstrate } from './ChartSubstrate'
import { IconBezel } from './IconBezel'
import { Ripple, type RippleHandle } from './Ripple'
import {
  STEP_ICON, MARKER_ICON, MODE_ICON, MODE_LABEL, ROUTE_VIEWBOX, ROUTE_PATH_D,
} from './icons'

// Desktop + motion-allowed is the only context that gets the pinned scrub. Mobile and
// prefers-reduced-motion keep the static stack (mirrors the Hero's canUse3D contract).
const DESKTOP_MOTION = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

// Nocturne chart backdrop — built from theme tokens so a tenant restyle flows through.
const NOCTURNE =
  'radial-gradient(130% 130% at 70% 0%, var(--navy-700) 0%, var(--navy-900) 55%, color-mix(in srgb, var(--navy-900) 55%, #000) 100%)'

export function Journey() {
  const j = c.journey
  const steps = j.steps
  const n = steps.length
  const modes = c.hero.showVehicles // Step 3 reflects the tenant's actual freight modes

  const rootRef = useRef<HTMLElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const trailRef = useRef<SVGPathElement>(null)
  const trailGlowRef = useRef<SVGPathElement>(null)
  const markerRef = useRef<SVGGElement>(null)
  const dotRefs = useRef<SVGGElement[]>([])
  const glyphRefs = useRef<SVGGElement[]>([])
  const cardRefs = useRef<HTMLDivElement[]>([])
  const rippleRef = useRef<RippleHandle>(null)
  const goldFlashRef = useRef<HTMLDivElement>(null)
  const prevDwell = useRef(0) // resting state is "parked at step 0" — no ripple on mount

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add(DESKTOP_MOTION, () => {
      const path = pathRef.current
      const root = rootRef.current
      if (!path || !root) return
      const len = path.getTotalLength()

      // Place station nodes at equal arc-length fractions so the marker parks on them.
      dotRefs.current.forEach((dot, i) => {
        if (!dot) return
        const pt = path.getPointAtLength((i / (n - 1)) * len)
        dot.setAttribute('transform', `translate(${pt.x},${pt.y})`)
      })
      gsap.set([trailRef.current, trailGlowRef.current], { attr: { 'stroke-dasharray': len, 'stroke-dashoffset': len } })

      const apply = (progress: number) => {
        const f = journeyFrame(progress, n)
        const pt = path.getPointAtLength(f.markerT * len)
        gsap.set(markerRef.current, { attr: { transform: `translate(${pt.x},${pt.y})` } })
        gsap.set([trailRef.current, trailGlowRef.current], { attr: { 'stroke-dashoffset': len * (1 - f.routeProgress) } })
        glyphRefs.current.forEach((g, i) => g && gsap.set(g, { opacity: f.stepOpacity[i] }))
        dotRefs.current.forEach((d, i) =>
          d && gsap.set(d, { opacity: i <= f.activeStep ? 1 : 0.35, scale: i === f.activeStep ? 1 : 0.85, transformOrigin: 'center' }),
        )
        cardRefs.current.forEach((card, i) => {
          if (!card) return
          const o = f.stepOpacity[i]
          gsap.set(card, { opacity: o, y: (1 - o) * 16, filter: `blur(${(1 - o) * 5}px)`, pointerEvents: o > 0.5 ? 'auto' : 'none' })
        })

        // Arrival ripple: fire on the rising edge into a dwell at a new station.
        if (f.phase === 'dwell' && f.activeStep !== prevDwell.current) {
          prevDwell.current = f.activeStep
          const node = path.getPointAtLength((f.activeStep / (n - 1)) * len)
          const isFinal = f.activeStep === n - 1
          rippleRef.current?.fire(node.x, node.y, isFinal ? 'gold' : 'sky')
          if (isFinal && goldFlashRef.current) {
            gsap.fromTo(goldFlashRef.current, { opacity: 0 }, { opacity: 0.09, duration: 0.45, yoyo: true, repeat: 1, ease: 'sine.inOut' })
          }
        }
      }
      apply(0)

      const st = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8, // smooths the animation against chunky wheel/trackpad deltas
        onUpdate: (self) => apply(self.progress),
      })
      return () => st.kill()
    })
  }, { scope: rootRef })

  return (
    <section
      ref={rootRef}
      id="journey"
      aria-label="How your shipment moves, from pickup to delivery"
      className="text-[var(--cream-50)] md:motion-safe:h-[500vh]"
      style={{ background: NOCTURNE }}
    >
      {/* ---------- Static stack: mobile + reduced-motion (the semantic baseline) ---------- */}
      <div data-testid="journey-static" className="relative overflow-hidden md:motion-safe:hidden">
        <ChartSubstrate className="pointer-events-none absolute inset-0 h-full w-full opacity-60" />
        <div className="relative mx-auto max-w-2xl px-6 py-20">
          <h2 className="font-heading text-3xl font-extrabold leading-tight md:text-4xl">{j.title}</h2>
          <ol className="mt-12 space-y-12">
            {steps.map((s, i) => {
              const Icon = STEP_ICON[s.id]
              return (
                <li key={s.id} className="relative flex gap-5">
                  <div className="flex flex-col items-center">
                    <IconBezel icon={Icon} active={i === 0} size={48} className="shrink-0" />
                    <span className="mt-2 w-px flex-1 bg-[var(--sky-500)]/25 last:hidden" aria-hidden />
                  </div>
                  <div className="pb-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[var(--sky-300)]">{s.eyebrow}</p>
                    <h3 className="mt-1 font-heading text-xl font-bold text-white">{s.title}</h3>
                    <p className="mt-2 text-[var(--cream-50)]/70">{s.body}</p>
                    {s.id === 'freight' && (
                      <ul className="mt-4 flex gap-4">
                        {modes.map((m) => {
                          const M = MODE_ICON[m]
                          return (
                            <li key={m} className="flex items-center gap-1.5 text-sm font-medium text-[var(--sky-300)]">
                              <M size={18} aria-hidden /> {MODE_LABEL[m]}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
          <div className="mt-12">
            <Button href={j.cta.href}>{j.cta.label} <span aria-hidden="true">→</span></Button>
          </div>
        </div>
      </div>

      {/* ---------- Pinned stage: desktop + motion (display-toggled, real content) ---------- */}
      <div className="hidden md:motion-safe:block sticky top-0 h-screen overflow-hidden">
        <ChartSubstrate className="pointer-events-none absolute inset-0 h-full w-full" />
        {/* gold "delivered" flash — washes the chart warm on the final arrival */}
        <div
          ref={goldFlashRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ background: 'radial-gradient(60% 80% at 75% 30%, var(--gold-400), transparent 70%)' }}
        />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-8">
          <h2 className="font-heading text-3xl font-extrabold lg:text-4xl">{j.title}</h2>

          {/* Route + travelling marker (overflow-visible lets ripples bleed across the stage) */}
          <div className="relative mt-12">
            <svg viewBox={ROUTE_VIEWBOX} className="w-full overflow-visible" role="presentation">
              <defs>
                <filter id="journeyGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              {/* arrival ripples sit behind the route line */}
              <Ripple ref={rippleRef} />

              {/* faint full route — also the geometry source for marker/node placement */}
              <path ref={pathRef} d={ROUTE_PATH_D} fill="none" stroke="var(--sky-500)" strokeOpacity={0.16} strokeWidth={3} strokeLinecap="round" />
              {/* travelled trail — blurred glow copy + crisp copy on top */}
              <path ref={trailGlowRef} d={ROUTE_PATH_D} fill="none" stroke="var(--sky-500)" strokeWidth={6} strokeLinecap="round" opacity={0.5} filter="url(#journeyGlow)" />
              <path ref={trailRef} d={ROUTE_PATH_D} fill="none" stroke="var(--sky-300)" strokeWidth={3} strokeLinecap="round" />

              {steps.map((s, i) => (
                <g key={s.id} ref={(el) => { if (el) dotRefs.current[i] = el }}>
                  <circle r={6} fill="var(--navy-900)" stroke="var(--gold-400)" strokeWidth={2} />
                </g>
              ))}

              <g ref={markerRef}>
                <circle r={26} fill="var(--sky-500)" opacity={0.22} filter="url(#journeyGlow)" />
                <circle r={15} fill="var(--navy-900)" />
                <circle r={15} fill="none" stroke="var(--gold-400)" strokeWidth={2} />
                {steps.map((s, i) => {
                  const M = MARKER_ICON[s.id]
                  return (
                    <g key={s.id} ref={(el) => { if (el) glyphRefs.current[i] = el }} opacity={i === 0 ? 1 : 0} className="text-white">
                      <g transform="translate(-13,-13)"><M width={26} height={26} aria-hidden /></g>
                    </g>
                  )
                })}
              </g>
            </svg>
          </div>

          {/* Stacked step cards (crossfade driven by scroll) */}
          <div className="relative mt-10 h-44">
            {steps.map((s, i) => {
              const Icon = STEP_ICON[s.id]
              return (
                <div
                  key={s.id}
                  ref={(el) => { if (el) cardRefs.current[i] = el }}
                  className="absolute inset-0 max-w-2xl"
                  style={{ opacity: i === 0 ? 1 : 0 }}
                >
                  <div className="flex items-center gap-3">
                    <IconBezel icon={Icon} active size={52} />
                    <p className="text-sm font-semibold uppercase tracking-widest text-[var(--sky-300)]">{s.eyebrow}</p>
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-bold text-white lg:text-3xl">{s.title}</h3>
                  <p className="mt-3 max-w-xl text-lg text-[var(--cream-50)]/75">{s.body}</p>
                  {s.id === 'freight' && (
                    <ul className="mt-4 flex gap-5">
                      {modes.map((m) => {
                        const M = MODE_ICON[m]
                        return (
                          <li key={m} className="flex items-center gap-2 text-[var(--sky-300)]">
                            <M size={20} aria-hidden /> <span className="font-medium">{MODE_LABEL[m]}</span>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  {s.id === 'delivered' && (
                    <div className="mt-5"><Button href={j.cta.href}>{j.cta.label} <span aria-hidden="true">→</span></Button></div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
