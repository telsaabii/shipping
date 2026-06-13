import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
vi.mock('@/components/hero/Globe', () => ({ Globe: () => null }))
import Page from './page'
import { activeConfig as c } from '@/config/active'
describe('landing page', () => {
  it('renders the hero headline and CTAs', () => {
    render(<Page />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(c.hero.headline)
    expect(screen.getByRole('link', { name: new RegExp(c.hero.primaryCta.label) })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: c.hero.secondaryCta.label })).toBeInTheDocument()
  })
})
