import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Navbar } from './Navbar'

describe('Navbar', () => {
  it('shows company name and the quote CTA', () => {
    render(<Navbar />)
    expect(screen.getByText('Prime Shipping')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toHaveAttribute('href', '#quote')
  })
})
