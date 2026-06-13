import { describe, it, expect } from 'vitest'
import { primeShipping } from './prime-shipping'

describe('prime-shipping config', () => {
  it('pins the real Beirut HQ coordinates', () => {
    expect(primeShipping.origin.coords).toEqual({ lat: 33.8918743, lng: 35.506568 })
  })
  it('shows all three transport modes in the hero', () => {
    expect(primeShipping.hero.showVehicles).toEqual(
      expect.arrayContaining(['sea', 'air', 'land']),
    )
  })
  it('every land route has on-land waypoints', () => {
    for (const r of primeShipping.routes.filter(r => r.mode === 'land')) {
      expect(r.waypoints && r.waypoints.length).toBeGreaterThan(0)
    }
  })
})
