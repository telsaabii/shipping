import { Phone, MessageCircle, MapPin, Ship, Plane, Truck, FileCheck } from 'lucide-react'
import type { TransportMode } from '@/config/types'
import { activeConfig as c } from '@/config/active'

const MODE_BADGE: Record<TransportMode, { label: string; Icon: typeof Ship }> = {
  sea: { label: 'Sea Freight', Icon: Ship },
  air: { label: 'Air Cargo', Icon: Plane },
  land: { label: 'Land Transport', Icon: Truck },
}

// Service badges reflect the tenant's configured modes, plus customs if they clear it.
function useBadges() {
  const badges = c.hero.showVehicles.map((m) => MODE_BADGE[m])
  if (c.services.some((s) => s.id === 'customs')) badges.push({ label: 'Customs Clearing', Icon: FileCheck })
  return badges
}

// Dark glass trust/contact card: who to reach, how, and what we move.
export function TrustCard() {
  const { contact } = c
  const badges = useBadges()
  const waHref = `https://wa.me/${contact.whatsapp}`
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl md:p-8">
      <div className="flex items-center gap-2 text-sm text-white/70">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400/70 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        We usually reply within minutes
      </div>

      <h3 className="mt-4 font-heading text-xl font-bold text-white">Talk to our team</h3>
      <p className="mt-2 text-sm text-white/60">Message or call directly — a real person handles your shipment end to end.</p>

      <div className="mt-6 flex flex-col gap-3">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <MessageCircle size={18} aria-hidden /> Chat on WhatsApp
        </a>
        <a
          href={`tel:${contact.phone.replace(/\s+/g, '')}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white/85 transition hover:bg-white/[0.07]"
        >
          <Phone size={18} aria-hidden /> {contact.phone}
        </a>
      </div>

      <div className="my-6 h-px bg-white/10" />

      <p className="text-xs font-semibold uppercase tracking-widest text-white/40">What we move</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {badges.map(({ label, Icon }) => (
          <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80">
            <Icon size={14} className="text-[var(--sky-300)]" aria-hidden /> {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
