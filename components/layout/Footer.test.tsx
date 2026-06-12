import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Footer } from './Footer'
import { WhatsAppFab } from './WhatsAppFab'

describe('Footer', () => {
  it('renders the configured column headings and tagline', () => {
    render(<Footer />)
    expect(screen.getByText('Services')).toBeInTheDocument()
    expect(screen.getByText('Company')).toBeInTheDocument()
    expect(screen.getByText('Think local, ship global.')).toBeInTheDocument()
  })
})

describe('WhatsAppFab', () => {
  it('links to wa.me with the configured number', () => {
    render(<WhatsAppFab />)
    expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute('href', 'https://wa.me/9610000000')
  })
})
