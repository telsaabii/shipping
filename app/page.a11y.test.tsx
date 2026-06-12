import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
vi.mock('@/components/hero/Globe', () => ({ Globe: () => null }))
import Page from './page'
describe('a11y', () => {
  it('has no obvious violations', async () => {
    const { container } = render(<Page />)
    expect(await axe(container, {
      rules: { 'color-contrast': { enabled: false } }, // jsdom has no layout engine — contrast can't be computed; covered by manual review
      // jsdom cannot handle cross-frame messaging; skip iframe analysis
      iframes: false,
    })).toHaveNoViolations()
  })
})
