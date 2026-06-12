import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { QuoteForm } from './QuoteForm'
describe('QuoteForm', () => {
  it('renders a field per config field and the contact map', () => {
    render(<QuoteForm />)
    expect(screen.getByLabelText(/origin/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/destination/i)).toBeInTheDocument()
    expect(screen.getByTitle(/map/i)).toBeInTheDocument()
  })
  it('shows validation errors on empty submit', async () => {
    render(<QuoteForm />)
    await userEvent.click(screen.getByRole('button', { name: /request quote/i }))
    expect(await screen.findByText(/required/i)).toBeInTheDocument()
  })
  it('shows the success state after a valid submit', async () => {
    render(<QuoteForm />)
    for (const label of ['Origin', 'Destination', 'Cargo type', 'Weight (kg)', 'Your name', 'Email', 'Phone', 'Message']) {
      await userEvent.type(screen.getByLabelText(label), 'test value')
    }
    await userEvent.click(screen.getByRole('button', { name: /request quote/i }))
    expect(await screen.findByText(/thanks/i)).toBeInTheDocument()
  })
})
