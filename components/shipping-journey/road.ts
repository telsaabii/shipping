import { CatmullRomCurve3, Vector3 } from 'three'

// World-space layout. The truck drives from warehouse (start) past the port
// (mid) to the destination marker (end). All Y ~ 0 so the truck sits on the
// ground plane. Tuned for a chase camera ~8 units back, ~4 up.
export const ROAD_START: [number, number, number] = [-30, 0, 10]
export const ROAD_END: [number, number, number] = [30, 0, -8]

// Scene-prop anchor points (consumed by SceneProps so they sit along the path).
// The warehouse sits beside-and-ahead of the road start so the chase camera
// (which begins behind the truck at ~[-36, 4.5, 17]) frames it as a backdrop
// the truck pulls away from, rather than clipping into its wall.
export const WAREHOUSE_POS: [number, number, number] = [-38, 0, 4]
export const PORT_POS: [number, number, number] = [2, 0, 14]
export const DESTINATION_POS: [number, number, number] = [33, 0, -9]

const CONTROL_POINTS: [number, number, number][] = [
  ROAD_START,
  [-18, 0, -4],
  [-4, 0, 8],
  [10, 0, 4],
  [20, 0, -6],
  ROAD_END,
]

export function buildRoad(): CatmullRomCurve3 {
  const pts = CONTROL_POINTS.map(([x, y, z]) => new Vector3(x, y, z))
  // `centripetal` avoids self-intersections/cusps on uneven control spacing.
  return new CatmullRomCurve3(pts, false, 'centripetal', 0.5)
}

// getPointAt/getTangentAt use arc-length parameterization → constant speed.
export function sampleRoad(curve: CatmullRomCurve3, t: number) {
  const clamped = Math.min(1, Math.max(0, t))
  return {
    position: curve.getPointAt(clamped),
    tangent: curve.getTangentAt(clamped).normalize(),
  }
}
