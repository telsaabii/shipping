import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Navbar } from './Navbar'

describe('Navbar', () => {
  it('shows company name and the quote CTA', () => {
    render(<Navbar />)
    expect(screen.getByText('Prime Shipping')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toHaveAttribute('href', '#quote')
  })

  it('hamburger button is present with correct aria attributes when closed', () => {
    render(<Navbar />)
    const btn = screen.getByRole('button', { name: 'Open menu' })
    expect(btn).toBeInTheDocument()
    expect(btn).toHaveAttribute('aria-expanded', 'false')
  })

  it('clicking hamburger opens the drawer and shows nav links', () => {
    render(<Navbar />)
    const btn = screen.getByRole('button', { name: 'Open menu' })
    fireEvent.click(btn)

    // Drawer appears as a dialog
    expect(screen.getByRole('dialog', { name: 'Mobile navigation' })).toBeInTheDocument()

    // All section links are in the drawer
    const coverageLinks = screen.getAllByText('Coverage')
    expect(coverageLinks.length).toBeGreaterThan(0)

    // Button label and aria-expanded update
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('clicking a drawer link closes the drawer', () => {
    render(<Navbar />)
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const drawer = screen.getByRole('dialog')
    expect(drawer).toBeInTheDocument()

    // Click a link inside the drawer specifically
    const drawerLink = drawer.querySelector('a[href="#coverage"]') as HTMLElement
    fireEvent.click(drawerLink)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('pressing Escape closes the drawer', () => {
    render(<Navbar />)
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Get a Quote CTA remains visible regardless of drawer state', () => {
    render(<Navbar />)
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toBeInTheDocument()
  })
})
