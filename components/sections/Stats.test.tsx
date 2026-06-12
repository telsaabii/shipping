import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Stats } from './Stats'
describe('Stats', () => {
  it('renders every stat label from config', () => {
    render(<Stats />)
    for (const l of ['Shipments delivered', 'Countries served', 'On-time delivery', 'Cargo moved / yr']) {
      expect(screen.getByText(l)).toBeInTheDocument()
    }
  })
})
