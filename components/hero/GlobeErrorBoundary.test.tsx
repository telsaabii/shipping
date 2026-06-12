import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import { GlobeErrorBoundary } from './GlobeErrorBoundary'

function Thrower(): never {
  throw new Error('Globe chunk failed to load')
}

describe('GlobeErrorBoundary', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it('renders nothing when a child throws, without propagating the error', () => {
    const { container } = render(
      <GlobeErrorBoundary>
        <Thrower />
      </GlobeErrorBoundary>
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders children normally when no error occurs', () => {
    const { getByText } = render(
      <GlobeErrorBoundary>
        <div>Globe content</div>
      </GlobeErrorBoundary>
    )
    expect(getByText('Globe content')).toBeTruthy()
  })
})
