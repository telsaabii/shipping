import { describe, it, expect, vi, afterEach } from 'vitest'
import { canUse3D } from '@/lib/canUse3D'

function stub({ reduce = false, width = 1280, webgl = true }) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? reduce : false,
  }))
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true })
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    if (tag === 'canvas') return { getContext: () => (webgl ? {} : null) } as unknown as HTMLCanvasElement
    // These tests only ever request 'canvas'; non-canvas tags don't need the real impl.
    return {} as HTMLElement
  }) as typeof document.createElement)
}

afterEach(() => vi.restoreAllMocks())

describe('canUse3D', () => {
  it('is true on a wide desktop with webgl and no reduced-motion', () => {
    stub({}); expect(canUse3D()).toBe(true)
  })
  it('is false when prefers-reduced-motion is set', () => {
    stub({ reduce: true }); expect(canUse3D()).toBe(false)
  })
  it('is false below 768px', () => {
    stub({ width: 640 }); expect(canUse3D()).toBe(false)
  })
  it('is false when webgl is unavailable', () => {
    stub({ webgl: false }); expect(canUse3D()).toBe(false)
  })
})
