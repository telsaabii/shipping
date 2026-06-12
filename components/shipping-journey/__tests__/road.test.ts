import { describe, it, expect } from 'vitest'
import { Vector3 } from 'three'
import {
  buildRoad,
  buildRoadGeometry,
  ROAD_START,
  ROAD_END,
  ROAD_Y,
  sampleRoad,
} from '@/components/shipping-journey/road'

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

  describe('buildRoadGeometry', () => {
    const segments = 64
    const geo = buildRoadGeometry(buildRoad(), 4, segments)

    it('has two vertices per sample (left/right of the tangent)', () => {
      const pos = geo.getAttribute('position')
      expect(pos.count).toBe((segments + 1) * 2)
    })

    it('lies flat at ROAD_Y', () => {
      const pos = geo.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        expect(pos.getY(i)).toBeCloseTo(ROAD_Y, 5)
      }
    })

    it('indexes two triangles per segment quad', () => {
      expect(geo.getIndex()?.count).toBe(segments * 6)
    })

    it('keeps the ribbon centered on the curve (midpoint of each pair ~ curve point)', () => {
      const pos = geo.getAttribute('position')
      const curve = buildRoad()
      for (let i = 0; i <= segments; i += 8) {
        const onCurve = curve.getPointAt(i / segments)
        const mx = (pos.getX(i * 2) + pos.getX(i * 2 + 1)) / 2
        const mz = (pos.getZ(i * 2) + pos.getZ(i * 2 + 1)) / 2
        expect(mx).toBeCloseTo(onCurve.x, 4)
        expect(mz).toBeCloseTo(onCurve.z, 4)
      }
    })
  })
})
