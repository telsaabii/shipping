import { describe, it, expect } from 'vitest'
import { themeToCssVars } from './theme'
import { primeShipping } from '@/config/clients/prime-shipping'

describe('themeToCssVars', () => {
  it('maps tokens to CSS custom properties', () => {
    const vars = themeToCssVars(primeShipping.theme) as Record<string, string>
    expect(vars['--navy-700']).toBe('#16335a')
    expect(vars['--sky-500']).toBe('#5a9fd4')
    expect(vars['--cta-from']).toBe('#5a9fd4')
  })
})
