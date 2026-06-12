import { describe, it, expect } from 'vitest'
import { panelForProgress, PANEL_COUNT } from '@/components/shipping-journey/panelProgress'

describe('panelForProgress', () => {
  it('maps scroll progress to one of four panels', () => {
    expect(panelForProgress(0)).toBe(0)
    expect(panelForProgress(0.1)).toBe(0)
    expect(panelForProgress(0.25)).toBe(1)
    expect(panelForProgress(0.49)).toBe(1)
    expect(panelForProgress(0.5)).toBe(2)
    expect(panelForProgress(0.74)).toBe(2)
    expect(panelForProgress(0.75)).toBe(3)
    expect(panelForProgress(1)).toBe(3)
  })
  it('clamps out-of-range input', () => {
    expect(panelForProgress(-5)).toBe(0)
    expect(panelForProgress(99)).toBe(3)
  })
  it('exposes the panel count', () => {
    expect(PANEL_COUNT).toBe(4)
  })
})
