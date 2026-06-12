import type { ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'whatsapp'

const base = 'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition'
const styles: Record<Variant, string> = {
  primary: 'text-white bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] hover:brightness-110',
  secondary: 'text-white border border-white/25 bg-white/5 hover:bg-white/10',
  whatsapp: 'text-white bg-[#25D366] hover:brightness-110',
}

export function Button({ children, href, variant = 'primary', wa }: {
  children: ReactNode
  href?: string
  variant?: Variant
  wa?: string
}) {
  const link = variant === 'whatsapp' && wa ? `https://wa.me/${wa}` : (href ?? '#')
  const external = variant === 'whatsapp' && !!wa
  return <a href={link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${base} ${styles[variant]}`}>{children}</a>
}
