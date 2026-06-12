import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { WhyUs } from './WhyUs'

describe('WhyUs', () => {
  it('renders at least 4 value-prop titles from config', () => {
    render(<WhyUs />)
    for (const t of ['In-house customs expertise', 'True door-to-door', 'A dedicated agent', 'Fully insured']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
  })
})
