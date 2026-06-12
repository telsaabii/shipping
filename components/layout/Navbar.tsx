'use client'
import { useEffect, useState } from 'react'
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

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 80)
    on()
    window.addEventListener('scroll', on)
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? 'bg-[var(--navy-800)]/95 shadow-lg py-3' : 'py-5'}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <a href="#" className="flex items-center gap-3 font-heading font-extrabold">
          <img src={c.company.logo} alt={c.company.name} className="h-9 w-9 rounded-lg object-cover" />
          <span>{c.company.name}</span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-white/80 md:flex">
          {links.map(l => (
            <a key={l.href} href={l.href} className="hover:text-white">
              {l.label}
            </a>
          ))}
        </div>
        <Button href="#quote">Get a Quote</Button>
      </nav>
    </header>
  )
}
