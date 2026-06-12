// Activates R3F's JSX augmentation for intrinsic elements (<mesh>, <primitive>).
import type {} from '@react-three/fiber'
import { useMemo } from 'react'
import { buildRoad, buildRoadGeometry, ROAD_Y } from './road'

/**
 * Visible asphalt ribbon under the truck's path, plus a thin warm centerline a
 * hair higher so it reads on top of the road. Geometry is built once (the curve
 * is static) — no per-frame work.
 */
export function RoadMesh() {
  const curve = useMemo(() => buildRoad(), [])
  const asphalt = useMemo(() => buildRoadGeometry(curve, 5, 220), [curve])
  const centerline = useMemo(() => buildRoadGeometry(curve, 0.28, 220), [curve])

  return (
    <group>
      <mesh geometry={asphalt} receiveShadow>
        {/* Mid slate, not near-black — reads as a road against the warm dusk ground. */}
        <meshStandardMaterial color="#4b4f58" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Slight lift above the asphalt to avoid z-fighting; warm dusk-lit stripe. */}
      <mesh geometry={centerline} position={[0, ROAD_Y * 0.5, 0]}>
        <meshStandardMaterial
          color="#e8c477"
          roughness={0.6}
          emissive="#3a2c10"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  )
}
