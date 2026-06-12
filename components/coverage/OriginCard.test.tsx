import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { OriginCard } from './OriginCard'

describe('OriginCard', () => {
  it('embeds the origin map and shows the city', () => {
    render(<OriginCard />)
    expect(screen.getByTitle('origin map')).toHaveAttribute('src', expect.stringContaining('output=embed'))
    expect(screen.getByText(/Beirut, Lebanon/)).toBeInTheDocument()
    expect(screen.getByText('Prime Shipping HQ')).toBeInTheDocument()
  })

  it('displays coordinates with correct hemisphere indicators', () => {
    render(<OriginCard />)
    expect(screen.getByText(/33\.8919° N, 35\.5066° E/)).toBeInTheDocument()
  })
})
