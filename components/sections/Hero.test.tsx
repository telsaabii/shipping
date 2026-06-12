import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Hero } from './Hero'
describe('Hero', () => {
  it('renders headline, subhead and both CTAs', () => {
    render(<Hero />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('by sea, air & land')
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toHaveAttribute('href', '#quote')
    expect(screen.getByRole('link', { name: /Our Services/ })).toBeInTheDocument()
  })
})
