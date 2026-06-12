'use client'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
export function Hero() {
  const h = c.hero
  return (
    <section className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_72%_40%,#1a4f7e,#0a1d34_60%)]">
      {/* GLOBE SLOT — Task 25 mounts the 3D globe here, behind the copy */}
      <img src={c.company.heroPoster} alt="" aria-hidden className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 opacity-90" id="hero-poster" />
      <div className="relative z-20 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6">
        <div className="max-w-xl">
          <h1 className="font-heading text-4xl font-extrabold leading-tight md:text-6xl">
            {h.headline} <span className="text-[var(--sky-300)]">{h.headlineEmphasis}</span>
          </h1>
          <p className="mt-5 max-w-md text-white/70">{h.subhead}</p>
          <div className="mt-8 flex gap-4">
            <Button href={h.primaryCta.href}>{h.primaryCta.label} →</Button>
            <Button href={h.secondaryCta.href} variant="secondary">{h.secondaryCta.label}</Button>
          </div>
          <div className="mt-7 flex gap-6 text-xs uppercase tracking-widest text-white/50">
            <span>🚢 <b className="text-[var(--sky-300)]">Sea</b></span>
            <span>✈️ <b className="text-[var(--sky-300)]">Air</b></span>
            <span>🚚 <b className="text-[var(--sky-300)]">Land</b></span>
          </div>
        </div>
      </div>
    </section>
  )
}
