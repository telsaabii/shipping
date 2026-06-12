import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { FinalCta } from './FinalCta'

describe('FinalCta', () => {
  it('renders the heading and a wa.me link', () => {
    render(<FinalCta />)
    expect(screen.getByText('Ready to ship worldwide?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/9610000000')
  })
})
