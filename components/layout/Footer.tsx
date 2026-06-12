import { activeConfig as c } from '@/config/active'

export function Footer() {
  return (
    <footer className="bg-[var(--navy-900)] border-t border-white/10 py-12">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-3 font-heading font-extrabold">
            <img src={c.company.logo} alt="" className="h-9 w-9 rounded-lg object-cover" />
            {c.company.name}
          </div>
          <p className="mt-3 text-sm text-white/50">{c.company.tagline}</p>
        </div>
        {c.footer.columns.map(col => (
          <div key={col.heading}>
            <h3 className="font-heading text-sm font-bold text-white/80">{col.heading}</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/55">
              {col.links.map(l => (
                <li key={l.label}>
                  <a href={l.href} className="hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-10 text-center text-xs text-white/40">
        © {c.company.name}. {(c.footer.certifications ?? []).join(' · ')}
      </p>
    </footer>
  )
}
