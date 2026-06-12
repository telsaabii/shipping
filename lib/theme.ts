import type { CSSProperties } from 'react'
import type { SiteConfig } from '@/config/types'

export function themeToCssVars(t: SiteConfig['theme']): CSSProperties {
  // fontHeading/fontBody are intentionally not emitted here — next/font injects --font-heading/--font-body via the html className.
  return {
    '--navy-900': t.navy900, '--navy-800': t.navy800, '--navy-700': t.navy700,
    '--sky-500': t.sky500, '--sky-300': t.sky300, '--cream-50': t.cream50,
    '--ink-900': t.ink900, '--gold-400': t.gold400,
    '--cta-from': t.ctaFrom, '--cta-to': t.ctaTo,
  } as CSSProperties
}
