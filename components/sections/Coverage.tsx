import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'
import { OriginCard } from '@/components/coverage/OriginCard'
import { WorldMap } from '@/components/coverage/WorldMap'
export function Coverage() {
  return (
    <Section id="coverage" className="bg-[var(--navy-800)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-extrabold md:text-4xl">From our door in {c.origin.city.split(',')[0]} — <span className="text-[var(--sky-300)]">to the world</span></h2>
          <p className="mt-2 text-sm text-white/60">Sea, air & land lanes to ports across every continent.</p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr]">
          <OriginCard /><WorldMap />
        </div>
      </div>
    </Section>
  )
}
