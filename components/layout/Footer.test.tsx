import { render, screen, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { Footer } from './Footer'
import { activeConfig } from '@/config/active'

describe('Footer', () => {
  it('renders the company name and tagline', () => {
    render(<Footer />)
    expect(screen.getByText(activeConfig.company.name)).toBeInTheDocument()
    expect(screen.getByText(activeConfig.company.tagline)).toBeInTheDocument()
  })

  it('links to each on-page section anchor', () => {
    render(<Footer />)
    const nav = within(screen.getByRole('navigation', { name: /Footer/ }))
    expect(nav.getByRole('link', { name: /Services/ })).toHaveAttribute('href', '#services')
    expect(nav.getByRole('link', { name: /How it works/ })).toHaveAttribute('href', '#journey')
    expect(nav.getByRole('link', { name: /Get a quote/ })).toHaveAttribute('href', '#quote')
  })

  it('exposes WhatsApp and phone contact links', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', `https://wa.me/${activeConfig.contact.whatsapp}`)
    expect(screen.getByRole('link', { name: new RegExp(activeConfig.contact.phone.replace(/[+]/g, '\\+')) }))
      .toHaveAttribute('href', `tel:${activeConfig.contact.phone.replace(/\s+/g, '')}`)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Footer />)
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations()
  })
})
