import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Counter } from './Counter'

describe('Counter', () => {
  it('renders the final value and suffix immediately when reduced motion', () => {
    render(<Counter value={120} suffix="+" reducedMotion />)
    expect(screen.getByText('120+')).toBeInTheDocument()
  })

  it('formats thousands with locale-stable comma separator', () => {
    render(<Counter value={50000} suffix="+" reducedMotion />)
    expect(screen.getByText('50,000+')).toBeInTheDocument()
  })

  it('snaps to the final value when reducedMotion arrives after mount', () => {
    const { rerender } = render(<Counter value={120} suffix="+" />)
    rerender(<Counter value={120} suffix="+" reducedMotion />)
    expect(screen.getByText('120+')).toBeInTheDocument()
  })
})
