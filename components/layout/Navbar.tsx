'use client'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'

const links = [
  { label: 'Services', href: '#services' },
  { label: 'Coverage', href: '#coverage' },
  { label: 'How it works', href: '#how' },
  { label: 'Contact', href: '#quote' },
]

export function Navbar() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 80)
    on()
    window.addEventListener('scroll', on)
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? 'bg-[var(--navy-800)]/95 shadow-lg py-3' : 'py-5'}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <a href="#" className="flex items-center gap-3 font-heading font-extrabold">
          <img src={c.company.logo} alt="" className="h-9 w-9 rounded-lg object-cover" />
          <span>{c.company.name}</span>
        </a>

        {/* Desktop links */}
        <div className="hidden items-center gap-7 text-sm text-white/80 md:flex">
          {links.map(l => (
            <a key={l.href} href={l.href} className="hover:text-white">
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* CTA — always visible */}
          <Button href="#quote">Get a Quote</Button>

          {/* Hamburger — mobile only */}
          <button
            className="md:hidden text-white p-1"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen(o => !o)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile slide-in drawer */}
      {open && (
        <nav
          role="dialog"
          aria-label="Mobile navigation"
          className="fixed inset-y-0 right-0 z-50 w-64 bg-[var(--navy-800)] shadow-2xl flex flex-col gap-6 px-8 pt-24 pb-10 transition-transform md:hidden"
        >
          {links.map(l => (
            <a
              key={l.href}
              href={l.href}
              className="text-lg text-white/90 hover:text-white"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
          <a
            href={`https://wa.me/${c.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg text-white/90 hover:text-white"
            onClick={() => setOpen(false)}
          >
            WhatsApp
          </a>
        </nav>
      )}
    </header>
  )
}
