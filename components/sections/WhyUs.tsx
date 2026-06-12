import * as Icons from 'lucide-react'
import type { ComponentType } from 'react'
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'

export function WhyUs() {
  return (
    <Section className="bg-[var(--navy-900)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-heading text-3xl font-extrabold md:text-4xl">Why shippers choose {c.company.name}.</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {c.valueProps.map(v => {
            const I = (Icons as unknown as Record<string, ComponentType<{ className?: string }>>)[v.icon] ?? Icons.Check
            return (
              <div key={v.title} className="flex gap-4">
                <I className="h-7 w-7 shrink-0 text-[var(--sky-300)]" />
                <div><h3 className="font-heading font-semibold">{v.title}</h3>
                  <p className="mt-1 text-sm text-white/60">{v.text}</p></div>
              </div>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
