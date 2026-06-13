import { MapPin, ExternalLink } from 'lucide-react'
import { activeConfig as c } from '@/config/active'
import { MapEmbed } from './MapEmbed'

// Compact, low-weight location strip beneath the two-column grid: address + an
// "Open in Maps" deep link on one side, a small map preview on the other.
export function LocationCard() {
  const { contact, origin, company } = c
  return (
    <div className="grid gap-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl md:grid-cols-[1fr_1.3fr] md:items-center md:p-6">
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/40">
          <MapPin size={14} aria-hidden /> Find us
        </p>
        <p className="mt-2 font-heading text-lg font-bold text-white">{company.name}</p>
        <p className="mt-1 text-sm text-white/60">{origin.label} · {origin.city}</p>
        <a
          href={contact.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
        >
          Open in Maps <ExternalLink size={15} aria-hidden />
        </a>
      </div>
      <MapEmbed className="h-44" />
    </div>
  )
}
