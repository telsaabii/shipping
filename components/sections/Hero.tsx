'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
import { GlobeErrorBoundary } from '@/components/hero/GlobeErrorBoundary'
const Globe = dynamic(() => import('@/components/hero/Globe').then(m => m.Globe), { ssr: false })

function canUse3D() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.innerWidth < 768) return false
  try { return !!document.createElement('canvas').getContext('webgl') } catch { return false }
}

const MODE_LEGEND: Record<'sea'|'air'|'land', { emoji: string; label: string }> = {
  sea: { emoji: '🚢', label: 'Sea' }, air: { emoji: '✈️', label: 'Air' }, land: { emoji: '🚚', label: 'Land' },
}

export function Hero() {
  const h = c.hero
  const [use3D, setUse3D] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)
  const sectionRef = useRef<HTMLElement>(null)
  useEffect(() => { setUse3D(canUse3D()) }, [])
  // spec §4.4: pause the globe's animation loop when the hero is scrolled out of view
  useEffect(() => {
    if (!sectionRef.current) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 })
    io.observe(sectionRef.current)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={sectionRef} className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_72%_40%,#1a4f7e,#0a1d34_60%)]">
      <div className="absolute right-0 top-0 h-full w-full md:w-[55%]">
        <span className="sr-only">Animated globe showing sea, air and land shipping routes</span>
        {use3D && <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} aria-hidden>
          <GlobeErrorBoundary><Globe onReady={() => setReady(true)} paused={!visible} /></GlobeErrorBoundary></div>}
        <img src={c.company.heroPoster} alt="" aria-hidden width={1440} height={900}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${use3D && ready ? 'opacity-0' : 'opacity-90'}`} />
      </div>
      <div className="relative z-20 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6">
        <div className="max-w-xl">
          <h1 className="font-heading text-4xl font-extrabold leading-tight md:text-6xl">
            {h.headline} <span className="text-[var(--sky-300)]">{h.headlineEmphasis}</span></h1>
          <p className="mt-5 max-w-md text-white/70">{h.subhead}</p>
          <div className="mt-8 flex gap-4">
            <Button href={h.primaryCta.href}>{h.primaryCta.label} <span aria-hidden="true">→</span></Button>
            <Button href={h.secondaryCta.href} variant="secondary">{h.secondaryCta.label}</Button>
          </div>
          <div className="mt-7 flex gap-6 text-xs uppercase tracking-widest text-white/50">
            {h.showVehicles.map(m => <span key={m}>{MODE_LEGEND[m].emoji} <b className="text-[var(--sky-300)]">{MODE_LEGEND[m].label}</b></span>)}
          </div>
        </div>
      </div>
    </section>
  )
}
