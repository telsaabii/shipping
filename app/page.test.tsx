import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
vi.mock('@/components/hero/Globe', () => ({ Globe: () => null }))
import Page from './page'
describe('landing page', () => {
  it('renders the key sections in order', () => {
    render(<Page />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByText('What we move, and how.')).toBeInTheDocument()
    expect(screen.getByText(/to the world/)).toBeInTheDocument()
    expect(screen.getByText('Get a quote')).toBeInTheDocument()
  })
})
