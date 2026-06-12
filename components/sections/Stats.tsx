'use client'
import { useEffect, useState } from 'react'
import { activeConfig as c } from '@/config/active'
import { Counter } from '@/components/ui/Counter'
export function Stats() {
  const [rm, setRm] = useState(false)
  useEffect(() => {
    setRm(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  return (
    <section className="bg-[linear-gradient(135deg,var(--navy-700),var(--navy-900))] py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        {c.stats.map(s => (
          <div key={s.label} className="text-center">
            <div className="font-heading text-4xl font-extrabold text-[var(--sky-300)]">
              <Counter value={s.value} suffix={s.suffix} reducedMotion={rm} />
            </div>
            <div className="mt-1 text-sm text-white/70">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
