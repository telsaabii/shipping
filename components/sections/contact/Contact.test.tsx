import { render, screen, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { Contact } from './Contact'
import { activeConfig } from '@/config/active'

describe('Contact', () => {
  it('renders the section title and intro from config', () => {
    render(<Contact />)
    expect(screen.getByRole('heading', { level: 2, name: activeConfig.quote.title })).toBeInTheDocument()
    expect(screen.getByText(activeConfig.quote.intro)).toBeInTheDocument()
  })

  it('links the direct WhatsApp chat to the configured number', () => {
    render(<Contact />)
    const chat = screen.getByRole('link', { name: /Chat on WhatsApp/ })
    expect(chat).toHaveAttribute('href', `https://wa.me/${activeConfig.contact.whatsapp}`)
    expect(chat).toHaveAttribute('target', '_blank')
  })

  it('embeds the map with an accessible title and an Open in Maps link', () => {
    render(<Contact />)
    expect(screen.getByTitle(activeConfig.contact.mapLabel)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open in Maps/ })).toHaveAttribute('href', activeConfig.contact.mapUrl)
  })

  it('shows service badges for the tenant freight modes plus customs', () => {
    render(<Contact />)
    expect(screen.getByText('Sea Freight')).toBeInTheDocument()
    expect(screen.getByText('Air Cargo')).toBeInTheDocument()
    expect(screen.getByText('Land Transport')).toBeInTheDocument()
    expect(screen.getByText('Customs Clearing')).toBeInTheDocument()
  })

  it('shows the first quote step with required contact fields', () => {
    render(<Contact />)
    expect(screen.getByLabelText(/Full name/)).toBeInTheDocument()
    expect(screen.getByLabelText(/WhatsApp \/ phone number/)).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Contact />)
    // jsdom has no layout engine (skip color-contrast) and can't analyse the map iframe.
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } }, iframes: false })).toHaveNoViolations()
  })
})
