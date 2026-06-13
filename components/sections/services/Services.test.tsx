import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { Services } from './Services'
import { activeConfig } from '@/config/active'

describe('Services', () => {
  it('renders the company identity from config', () => {
    render(<Services />)
    expect(screen.getByRole('heading', { level: 2, name: activeConfig.company.name })).toBeInTheDocument()
    expect(screen.getByText(activeConfig.contact.identityLine)).toBeInTheDocument()
  })

  it('renders every configured service with its title and body', () => {
    render(<Services />)
    for (const s of activeConfig.services) {
      expect(screen.getByRole('heading', { level: 3, name: s.title })).toBeInTheDocument()
      expect(screen.getByText(s.body)).toBeInTheDocument()
    }
  })

  it('exposes the #services anchor for the hero CTA', () => {
    const { container } = render(<Services />)
    expect(container.querySelector('section#services')).toBeInTheDocument()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Services />)
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations()
  })
})
