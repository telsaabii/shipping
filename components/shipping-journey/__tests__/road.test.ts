import { describe, it, expect } from 'vitest'
import { Vector3 } from 'three'
import { buildRoad, ROAD_START, ROAD_END, sampleRoad } from '@/components/shipping-journey/road'

describe('road', () => {
  it('starts at ROAD_START and ends at ROAD_END', () => {
    const curve = buildRoad()
    expect(curve.getPointAt(0).distanceTo(new Vector3(...ROAD_START))).toBeLessThan(0.001)
    expect(curve.getPointAt(1).distanceTo(new Vector3(...ROAD_END))).toBeLessThan(0.001)
  })
  it('stays on the ground plane (y ~ 0)', () => {
    const curve = buildRoad()
    for (let t = 0; t <= 1; t += 0.1) {
      expect(Math.abs(curve.getPointAt(t).y)).toBeLessThan(0.5)
    }
  })
  it('sampleRoad returns a position and a normalized tangent', () => {
    const { position, tangent } = sampleRoad(buildRoad(), 0.5)
    expect(position).toBeInstanceOf(Vector3)
    expect(tangent.length()).toBeCloseTo(1, 3)
  })
})
