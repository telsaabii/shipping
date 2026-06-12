import { describe, it, expect } from 'vitest'
import { buildVehicleFrame } from './useVehicleAnimation'
import type { RouteConfig } from '@/config/types'
const origin = { lat: 33.89, lng: 35.51 }
const land: RouteConfig = { mode:'land', to:{label:'Damascus',lat:33.51,lng:36.29},
  waypoints:[{lat:33.82,lng:35.62},{lat:33.55,lng:36.1}] }
const sea: RouteConfig = { mode:'sea', to:{label:'Rotterdam',lat:51.95,lng:4.14} }
describe('buildVehicleFrame', () => {
  it('land vehicle positions come only from its on-land waypoints (never origin->sea straight line)', () => {
    const f = buildVehicleFrame(origin, land, 0.5)
    expect(f.lat).toBeGreaterThanOrEqual(33.55); expect(f.lat).toBeLessThanOrEqual(33.82)
    expect(f.lng).toBeGreaterThanOrEqual(35.62); expect(f.lng).toBeLessThanOrEqual(36.1)
    expect(f.altitude).toBeLessThan(0.03)
  })
  it('samples every t of a land route inside the waypoint bounding box', () => {
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const f = buildVehicleFrame(origin, land, t)
      expect(f.lat).toBeGreaterThanOrEqual(33.55); expect(f.lat).toBeLessThanOrEqual(33.82)
      expect(f.lng).toBeGreaterThanOrEqual(35.62); expect(f.lng).toBeLessThanOrEqual(36.1)
    }
  })
  it('air vehicle flies at altitude', () => {
    expect(buildVehicleFrame(origin, { ...sea, mode:'air' }, 0.5).altitude).toBeGreaterThan(0.05)
  })
  it('sea vehicle hugs the surface', () => {
    expect(buildVehicleFrame(origin, sea, 0.5).altitude).toBeLessThan(0.03)
  })
  it('malformed land route without waypoints parks at the destination (still on land)', () => {
    const broken: RouteConfig = { mode:'land', to:{label:'Damascus',lat:33.51,lng:36.29} }
    const f = buildVehicleFrame(origin, broken, 0.5)
    expect(f.lat).toBe(33.51); expect(f.lng).toBe(36.29)
  })
})
