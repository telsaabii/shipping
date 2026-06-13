import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { QuoteForm } from './QuoteForm'
import { activeConfig } from '@/config/active'

const advanceToReview = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/Full name/), 'Tony Saab')
  await user.type(screen.getByLabelText(/WhatsApp \/ phone number/), '+961 70 123 456')
  await user.click(screen.getByRole('button', { name: /Next/ })) // → Route
  await user.click(screen.getByRole('button', { name: /Next/ })) // → Cargo
  await user.click(screen.getByRole('button', { name: /Next/ })) // → Review
}

describe('QuoteForm', () => {
  it('blocks advancing past step 1 until required fields are filled', async () => {
    const user = userEvent.setup()
    render(<QuoteForm />)
    await user.click(screen.getByRole('button', { name: /Next/ }))
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
    // still on the Contact step
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
    expect(screen.getByLabelText(/Full name/)).toBeInTheDocument()
  })

  it('advances through all steps once required fields are valid', async () => {
    const user = userEvent.setup()
    render(<QuoteForm />)
    await advanceToReview(user)
    expect(screen.getByText(activeConfig.quote.sendLabel)).toBeInTheDocument()
    expect(screen.getByText('Tony Saab')).toBeInTheDocument() // review summary
  })

  it('builds a wa.me link to the configured number with the encoded message', async () => {
    const user = userEvent.setup()
    render(<QuoteForm />)
    await advanceToReview(user)
    const send = screen.getByRole('link', { name: new RegExp(activeConfig.quote.sendLabel) })
    const href = send.getAttribute('href')!
    expect(href.startsWith(`https://wa.me/${activeConfig.contact.whatsapp}?text=`)).toBe(true)
    const text = decodeURIComponent(href.split('?text=')[1])
    expect(text).toContain(`Hello ${activeConfig.company.name}!`)
    expect(text).toContain('Name: Tony Saab')
    expect(text).toContain('WhatsApp: +961 70 123 456')
  })
})
