import type { CSSProperties } from 'react'
import type { SiteConfig } from '@/config/types'

export function themeToCssVars(t: SiteConfig['theme']): CSSProperties {
  // Color tokens are always emitted from config.
  const vars: Record<string, string> = {
    '--navy-900': t.navy900, '--navy-800': t.navy800, '--navy-700': t.navy700,
    '--sky-500': t.sky500, '--sky-300': t.sky300, '--cream-50': t.cream50,
    '--ink-900': t.ink900, '--gold-400': t.gold400,
    '--cta-from': t.ctaFrom, '--cta-to': t.ctaTo,
  }

  // Font tokens are emitted ONLY when the config value is a real font-family
  // string (e.g. '"DM Sans", sans-serif'). Values that reference a CSS variable
  // (e.g. 'var(--font-heading)') are skipped so the next/font-injected variables
  // remain in effect.
  //
  // Default tenants (like Prime) keep the built-in Poppins/Inter by leaving
  // fontHeading/fontBody as 'var(--font-heading)'/'var(--font-body)'. A tenant
  // can override typography from config alone by setting a concrete font-family
  // string — loading the font file is still their responsibility (a system font
  // stack requires no loading at all).
  if (t.fontHeading && !t.fontHeading.includes('var(')) {
    vars['--font-heading'] = t.fontHeading
  }
  if (t.fontBody && !t.fontBody.includes('var(')) {
    vars['--font-body'] = t.fontBody
  }

  return vars as CSSProperties
}
