import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

describe('harness', () => {
  it('renders', () => {
    render(<div>hello-harness</div>)
    expect(screen.getByText('hello-harness')).toBeInTheDocument()
  })
})
