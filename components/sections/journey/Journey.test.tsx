import { render, screen, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Journey } from './Journey'
import { activeConfig } from '@/config/active'

// GSAP drives a no-op in jsdom (no layout/SVG geometry); mock it like Globe is mocked.
vi.mock('@gsap/react', () => ({ useGSAP: () => ({}) }))

describe('Journey', () => {
  it('renders the section title and all step copy from config', () => {
    render(<Journey />)
    const stack = within(screen.getByTestId('journey-static'))
    expect(stack.getByRole('heading', { level: 2 })).toHaveTextContent(activeConfig.journey.title)
    for (const step of activeConfig.journey.steps) {
      expect(stack.getByText(step.title)).toBeInTheDocument()
      expect(stack.getByText(step.body)).toBeInTheDocument()
      expect(stack.getByText(step.eyebrow)).toBeInTheDocument()
    }
  })

  it('renders the final CTA from config', () => {
    render(<Journey />)
    const stack = within(screen.getByTestId('journey-static'))
    expect(stack.getByRole('link', { name: /Request a Quote/ })).toHaveAttribute('href', activeConfig.journey.cta.href)
  })

  it('reflects the tenant configured freight modes in the Step 3 visual', () => {
    render(<Journey />)
    const stack = within(screen.getByTestId('journey-static'))
    // prime-shipping ships sea + air + land
    expect(stack.getByText('Sea')).toBeInTheDocument()
    expect(stack.getByText('Air')).toBeInTheDocument()
    expect(stack.getByText('Land')).toBeInTheDocument()
  })

  it('renders an instrument bezel for every step in the static timeline', () => {
    render(<Journey />)
    const stack = within(screen.getByTestId('journey-static'))
    expect(stack.getAllByTestId('icon-bezel')).toHaveLength(activeConfig.journey.steps.length)
  })

  it('renders the decorative chart substrate behind the static timeline', () => {
    render(<Journey />)
    const stack = within(screen.getByTestId('journey-static'))
    const substrate = stack.getByTestId('chart-substrate')
    expect(substrate).toBeInTheDocument()
    expect(substrate).toHaveAttribute('aria-hidden', 'true')
  })

  it('has no accessibility violations in the static fallback', async () => {
    const { container } = render(<Journey />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
