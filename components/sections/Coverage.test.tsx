import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Coverage } from './Coverage'
describe('Coverage', () => {
  it('renders the heading with the origin city and a destination', () => {
    render(<Coverage />)
    expect(screen.getByText(/From our door in Beirut/)).toBeInTheDocument()
    expect(screen.getByText(/to the world/)).toBeInTheDocument()
    expect(screen.getByText('Rotterdam')).toBeInTheDocument()
  })
})
