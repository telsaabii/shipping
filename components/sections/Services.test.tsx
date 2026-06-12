import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Services } from './Services'

describe('Services', () => {
  it('renders all 5 service pillars from config', () => {
    render(<Services />)
    for (const t of ['Sea Freight', 'Air Freight', 'Land Freight', 'Customs Clearing', 'Door-to-Door']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThanOrEqual(5)
  })
})
