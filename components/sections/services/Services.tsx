import { Ship, FileCheck, PackageCheck } from 'lucide-react'
import type { ServiceId } from '@/config/types'
import { activeConfig as c } from '@/config/active'

const SERVICE_ICON: Record<ServiceId, typeof Ship> = {
  freight: Ship,
  customs: FileCheck,
  doorToDoor: PackageCheck,
}

// "What we do" — the company identity + the three core services, given a section of
// their own (previously crammed into the quote section's sidebar). Fulfils the Hero's
// "Our Services" (#services) link.
export function Services() {
  const { company, contact, services } = c
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-8 bg-[var(--navy-900)] py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--sky-300)]">Our Services</p>
          <h2 id="services-title" className="mt-2 font-heading text-3xl font-extrabold leading-tight md:text-4xl">{company.name}</h2>
          <p className="mt-3 text-lg text-white/70">{contact.identityLine}</p>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map((s) => {
            const Icon = SERVICE_ICON[s.id]
            return (
              <li key={s.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition-colors hover:bg-white/[0.07]">
                {s.image && (
                  <img src={s.image} alt="" aria-hidden width={640} height={360} className="aspect-[16/9] w-full object-cover" />
                )}
                <div className="p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--navy-700)] text-[var(--sky-300)]">
                    <Icon size={24} aria-hidden />
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-white/60">{s.body}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
