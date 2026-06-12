import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { WorldMap } from './WorldMap'
describe('WorldMap', () => {
  it('renders a labeled marker for each destination port + the origin', () => {
    render(<WorldMap />)
    expect(screen.getByText('Rotterdam')).toBeInTheDocument()
    expect(screen.getByText('Shanghai')).toBeInTheDocument()
    expect(screen.getByText(/Beirut/)).toBeInTheDocument()
  })
})
