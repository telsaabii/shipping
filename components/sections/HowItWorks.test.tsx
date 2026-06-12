import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { HowItWorks } from './HowItWorks'

describe('HowItWorks', () => {
  it('renders all 4 step titles in order', () => {
    render(<HowItWorks />)
    const titles = ['Request a quote', 'We pick up', 'Customs & transit', 'Delivered to your door']
    const headings = screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent)
    expect(headings).toEqual(titles)
  })
})
