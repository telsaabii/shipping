import { Phone, MessageCircle, MapPin } from 'lucide-react'
import { activeConfig as c } from '@/config/active'

// Section nav labels are structural (UI chrome), so they live here rather than in config.
const NAV = [
  { label: 'Services', href: '#services' },
  { label: 'How it works', href: '#journey' },
  { label: 'Get a quote', href: '#quote' },
]

export function Footer() {
  const { company, contact, origin } = c
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-white/10 bg-[var(--ink-900)] text-white/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <p className="font-heading text-lg font-bold text-white">{company.name}</p>
          <p className="mt-2 text-sm text-white/60">{company.tagline}</p>
          <p className="mt-1 text-sm text-white/60">{contact.identityLine}</p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-col gap-2 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="transition-colors hover:text-white">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-white">
            <MessageCircle size={16} aria-hidden /> WhatsApp
          </a>
          <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
            <Phone size={16} aria-hidden /> {contact.phone}
          </a>
          <span className="inline-flex items-center gap-2 text-white/60">
            <MapPin size={16} aria-hidden /> {origin.city}
          </span>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-5 text-xs text-white/50">
          © {year} {company.name}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
