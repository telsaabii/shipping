import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Counter } from './Counter'

describe('Counter', () => {
  it('renders the final value and suffix immediately when reduced motion', () => {
    render(<Counter value={120} suffix="+" reducedMotion />)
    expect(screen.getByText('120+')).toBeInTheDocument()
  })
})
