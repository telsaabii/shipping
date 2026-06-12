import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
vi.mock('react-globe.gl', () => ({ default: () => null }))
import { Globe } from './Globe'
describe('Globe', () => {
  it('mounts without throwing', () => {
    expect(() => render(<Globe onReady={() => {}} />)).not.toThrow()
  })
})
