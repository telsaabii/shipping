import * as Icons from 'lucide-react'
import type { ComponentType } from 'react'
import { activeConfig as c } from '@/config/active'

type IconCmp = ComponentType<{ className?: string }>
const icon = (name: string, fallback: IconCmp): IconCmp =>
  (Icons as unknown as Record<string, IconCmp>)[name] ?? fallback

function Panel({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div
      data-panel={index}
      className="journey-panel pointer-events-none absolute inset-0 flex items-center"
      style={{ opacity: index === 0 ? 1 : 0 }}
    >
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="max-w-md rounded-2xl bg-[var(--navy-900)]/70 p-8 backdrop-blur-md">
          {children}
        </div>
      </div>
    </div>
  )
}

export function JourneyPanels() {
  return (
    <div aria-hidden className="absolute inset-0 z-10">
      {/* 0 — Intro / pickup */}
      <Panel index={0}>
        <p className="text-xs uppercase tracking-widest text-[var(--sky-300)]">The journey</p>
        <h2 className="mt-3 font-heading text-4xl font-extrabold">From our dock to your door.</h2>
        <p className="mt-4 text-white/70">Follow a shipment with {c.company.name}, every leg of the way.</p>
      </Panel>

      {/* 1 — Services */}
      <Panel index={1}>
        <h2 className="font-heading text-3xl font-extrabold">What we move, and how.</h2>
        <ul className="mt-5 space-y-3">
          {c.services.slice(0, 4).map(s => {
            const I = icon(s.icon, Icons.Package)
            return (
              <li key={s.title} className="flex gap-3">
                <I className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sky-300)]" />
                <span><b className="font-heading">{s.title}.</b> <span className="text-white/60">{s.blurb}</span></span>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* 2 — Why Us */}
      <Panel index={2}>
        <h2 className="font-heading text-3xl font-extrabold">Why shippers choose {c.company.name}.</h2>
        <ul className="mt-5 space-y-3">
          {c.valueProps.slice(0, 3).map(v => {
            const I = icon(v.icon, Icons.Check)
            return (
              <li key={v.title} className="flex gap-3">
                <I className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sky-300)]" />
                <span><b className="font-heading">{v.title}.</b> <span className="text-white/60">{v.text}</span></span>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* 3 — How it works / delivery complete + CTA lead-in */}
      <Panel index={3}>
        <h2 className="font-heading text-3xl font-extrabold">Delivered. Here&apos;s how simple it was.</h2>
        <ol className="mt-5 space-y-2">
          {c.howItWorks.map(s => (
            <li key={s.step} className="flex gap-3 text-white/70">
              <span className="font-heading font-extrabold text-[var(--sky-300)]">{s.step}</span>
              <span><b className="text-white">{s.title}.</b> {s.text}</span>
            </li>
          ))}
        </ol>
        <a
          href={c.finalCta.primary.href}
          className="pointer-events-auto mt-6 inline-flex rounded-full bg-[var(--sky-500)] px-6 py-3 font-heading font-bold text-[var(--navy-900)]"
        >
          {c.finalCta.primary.label}
        </a>
      </Panel>
    </div>
  )
}
