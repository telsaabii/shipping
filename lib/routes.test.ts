import { describe, it, expect } from 'vitest'
import { modeColor, lerpLatLng, pointAlongPath } from './routes'

describe('routes', () => {
  it('assigns a distinct color per mode', () => {
    expect(modeColor('air')).not.toBe(modeColor('sea'))
    expect(modeColor('land')).not.toBe(modeColor('sea'))
  })

  it('lerps the midpoint', () => {
    expect(lerpLatLng({lat:0,lng:0},{lat:10,lng:20},0.5)).toEqual({lat:5,lng:10})
  })

  it('walks a multi-point path; t=1 hits the last point', () => {
    const p = pointAlongPath([{lat:0,lng:0},{lat:0,lng:10},{lat:0,lng:20}], 1)
    expect(p).toEqual({lat:0,lng:20})
  })

  it('throws on an empty path', () => {
    expect(() => pointAlongPath([], 0.5)).toThrow('empty path')
  })
})
