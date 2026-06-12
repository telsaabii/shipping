import * as Icons from 'lucide-react'
import type { ComponentType } from 'react'
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'

export function HowItWorks() {
  return (
    <Section id="how" className="bg-[var(--navy-800)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-heading text-3xl font-extrabold md:text-4xl">Shipping with {c.company.name} is simple.</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-4">
          {c.howItWorks.map(s => {
            const I = (Icons as unknown as Record<string, ComponentType<{ className?: string }>>)[s.icon] ?? Icons.Circle
            return (
              <li key={s.step} className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--sky-500)] font-heading text-lg font-extrabold text-[var(--navy-900)]">{s.step}</div>
                <I className="mt-4 h-6 w-6 text-[var(--sky-300)]" />
                <h3 className="mt-3 font-heading font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-white/60">{s.text}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </Section>
  )
}
