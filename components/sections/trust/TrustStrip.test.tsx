import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { TrustStrip } from './TrustStrip'
import { activeConfig } from '@/config/active'

describe('TrustStrip', () => {
  it('renders every configured trust item (duplicated for the seamless marquee)', () => {
    render(<TrustStrip />)
    for (const t of activeConfig.trust) {
      // two tracks → label appears twice; the duplicate track is aria-hidden
      expect(screen.getAllByText(t.label)).toHaveLength(2)
    }
  })

  it('exposes each trust item once to assistive tech (duplicate track hidden)', () => {
    render(<TrustStrip />)
    const lists = screen.getAllByRole('list') // getByRole excludes aria-hidden by default
    expect(lists).toHaveLength(1)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<TrustStrip />)
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations()
  })
})
