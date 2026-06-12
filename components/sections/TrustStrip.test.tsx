import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TrustStrip } from './TrustStrip'
describe('TrustStrip', () => {
  it('renders the configured trust stats', () => {
    render(<TrustStrip />)
    expect(screen.getByText('120+ countries')).toBeInTheDocument()
    expect(screen.getByText('IATA / FIATA member')).toBeInTheDocument()
  })
})
