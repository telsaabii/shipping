import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders an anchor with label and href', () => {
    render(<Button href="#quote">Get a Quote</Button>)
    const a = screen.getByRole('link', { name: 'Get a Quote' })
    expect(a).toHaveAttribute('href', '#quote')
  })
  it('whatsapp variant builds a wa.me link', () => {
    render(<Button variant="whatsapp" wa="9610000000">Chat</Button>)
    expect(screen.getByRole('link', { name: /Chat/ })).toHaveAttribute('href', 'https://wa.me/9610000000')
    expect(screen.getByRole('link', { name: /Chat/ })).toHaveAttribute('target', '_blank')
  })
})
