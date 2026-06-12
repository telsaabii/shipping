import type { LatLng, TransportMode } from '@/config/types'

export function modeColor(m: TransportMode): string {
  return { air: '#8fc1e8', sea: '#7fe0c0', land: '#e8b54a' }[m]
}

export function lerpLatLng(a: LatLng, b: LatLng, t: number): LatLng {
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t }
}

export function pointAlongPath(pts: LatLng[], t: number): LatLng {
  if (pts.length === 0) throw new Error('pointAlongPath: empty path')
  if (pts.length === 1) return pts[0]
  const clamped = Math.max(0, Math.min(1, t))
  const seg = clamped * (pts.length - 1)
  const i = Math.min(Math.floor(seg), pts.length - 2)
  return lerpLatLng(pts[i], pts[i + 1], seg - i)
}
