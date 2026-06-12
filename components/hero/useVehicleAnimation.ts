import type { LatLng, RouteConfig } from '@/config/types'
import { pointAlongPath } from '@/lib/routes'

export interface VehicleFrame { lat: number; lng: number; altitude: number; mode: RouteConfig['mode'] }

// Land vehicles MUST sample positions only from their curated on-land waypoints —
// never a straight origin->destination line that could cross water (spec §4.2).
// A land route missing waypoints (malformed config) parks at its destination,
// which is itself a land point, preserving the never-on-water guarantee.
// The guarantee depends on the curation contract in config/types.ts: consecutive waypoints must also have water-free straight segments between them.
export function buildVehicleFrame(origin: LatLng, route: RouteConfig, t: number): VehicleFrame {
  const path: LatLng[] = route.mode === 'land'
    ? (route.waypoints?.length ? route.waypoints : [route.to])
    : [origin, route.to]
  const p = pointAlongPath(path, t)
  const altitude = route.mode === 'air' ? 0.08 : 0.012
  return { lat: p.lat, lng: p.lng, altitude, mode: route.mode }
}
