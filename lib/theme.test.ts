import { describe, it, expect } from 'vitest'
import { themeToCssVars } from './theme'
import { primeShipping } from '@/config/clients/prime-shipping'
import type { SiteConfig } from '@/config/types'

describe('themeToCssVars', () => {
  it('maps color tokens to CSS custom properties', () => {
    const vars = themeToCssVars(primeShipping.theme) as Record<string, string>
    expect(vars['--navy-700']).toBe('#16335a')
    expect(vars['--sky-500']).toBe('#5a9fd4')
    expect(vars['--cta-from']).toBe('#5a9fd4')
  })

  it("Prime's theme does NOT emit font vars (var() values are skipped)", () => {
    const vars = themeToCssVars(primeShipping.theme) as Record<string, string>
    expect(vars['--font-heading']).toBeUndefined()
    expect(vars['--font-body']).toBeUndefined()
  })

  it('emits --font-heading when fontHeading is a concrete font-family string', () => {
    const customTheme: SiteConfig['theme'] = {
      ...primeShipping.theme,
      fontHeading: 'Georgia, serif',
    }
    const vars = themeToCssVars(customTheme) as Record<string, string>
    expect(vars['--font-heading']).toBe('Georgia, serif')
  })

  it('emits --font-body when fontBody is a concrete font-family string', () => {
    const customTheme: SiteConfig['theme'] = {
      ...primeShipping.theme,
      fontBody: '"DM Sans", sans-serif',
    }
    const vars = themeToCssVars(customTheme) as Record<string, string>
    expect(vars['--font-body']).toBe('"DM Sans", sans-serif')
  })
})
