import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ShippingJourney } from '@/components/shipping-journey/ShippingJourney'

// Mock the heavy 3D subtree exactly like the repo mocks Globe.
vi.mock('@/components/shipping-journey/JourneyScene', () => ({ default: () => null }))
// Force the no-3D path so the fallback sections render.
vi.mock('@/lib/canUse3D', () => ({ canUse3D: () => false }))

vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }))
vi.mock('@gsap/react', () => ({ useGSAP: () => {} }))

describe('ShippingJourney (fallback path)', () => {
  beforeEach(() => vi.clearAllMocks())
  it('renders the existing Services/WhyUs/HowItWorks sections when 3D is unavailable', async () => {
    render(<ShippingJourney />)
    // Headings come from the real section components (config-driven copy).
    expect(await screen.findByText(/what we move/i)).toBeInTheDocument()
    expect(screen.getByText(/why shippers choose/i)).toBeInTheDocument()
    expect(screen.getByText(/is simple/i)).toBeInTheDocument()
  })
})
