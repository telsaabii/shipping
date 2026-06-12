import * as Icons from 'lucide-react'
import type { ComponentType } from 'react'
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'

export function Services() {
  return (
    <Section id="services" className="bg-[var(--cream-50)] py-20 text-[var(--ink-900)]">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-heading text-3xl font-extrabold md:text-4xl">What we move, and how.</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {c.services.map(s => {
            const I = (Icons as unknown as Record<string, ComponentType<{ className?: string }>>)[s.icon] ?? Icons.Package
            return (
              <div key={s.title} className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <I className="h-8 w-8 text-[var(--sky-500)]" />
                <h3 className="mt-4 font-heading text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-black/60">{s.blurb}</p>
              </div>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
