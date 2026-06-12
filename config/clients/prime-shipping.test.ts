import { describe, it, expect } from 'vitest'
import { primeShipping } from './prime-shipping'

describe('prime-shipping config', () => {
  it('has the 5 service pillars', () => {
    expect(primeShipping.services).toHaveLength(5)
    expect(primeShipping.services.map(s => s.title)).toEqual(
      expect.arrayContaining(['Sea Freight', 'Air Freight', 'Land Freight', 'Customs Clearing', 'Door-to-Door']),
    )
  })
  it('pins the real Beirut HQ coordinates', () => {
    expect(primeShipping.origin.coords).toEqual({ lat: 33.8918743, lng: 35.506568 })
    expect(primeShipping.origin.mapsEmbedUrl).toContain('output=embed')
  })
  it('every land route has on-land waypoints', () => {
    for (const r of primeShipping.routes.filter(r => r.mode === 'land')) {
      expect(r.waypoints && r.waypoints.length).toBeGreaterThan(0)
    }
  })
})
