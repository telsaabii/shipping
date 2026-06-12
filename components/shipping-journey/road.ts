import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three'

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

// Height the road sits at above the ground plane — small positive lift so the
// asphalt never z-fights with the ground at y=0.
export const ROAD_Y = 0.02

/**
 * Triangle-strip ribbon of `width` world units centered on the curve, lying flat
 * at y = ROAD_Y. Two vertices per sample (left/right of the tangent), two
 * triangles per segment quad. `uv.y` runs along the curve so a tiling asphalt /
 * dashed-centerline material can repeat down the road.
 */
export function buildRoadGeometry(curve: CatmullRomCurve3, width = 4, segments = 200): BufferGeometry {
  const half = width / 2
  const positions: number[] = []
  const uvs: number[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t).normalize()
    // Left normal in the XZ plane (perpendicular to the tangent).
    const nx = -tan.z
    const nz = tan.x
    positions.push(p.x + nx * half, ROAD_Y, p.z + nz * half)
    positions.push(p.x - nx * half, ROAD_Y, p.z - nz * half)
    uvs.push(0, t * segments, 1, t * segments)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geo.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  // Two triangles per segment quad: (a,b,c) and (b,d,c).
  const index: number[] = []
  for (let i = 0; i < segments; i++) {
    const a = i * 2
    const b = a + 1
    const c = a + 2
    const d = a + 3
    index.push(a, b, c, b, d, c)
  }
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
