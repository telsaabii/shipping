import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Group, Vector3 } from 'three'
import { buildRoad, sampleRoad } from './road'

const TRUCK_URL = '/delivery_truck_2.glb'

// --- TUNE THESE IN THE BROWSER (Task 9) ---
const TRUCK_SCALE = 1.5          // start here; adjust until the truck reads ~6 units long
const TRUCK_YAW_OFFSET = Math.PI // model forward axis is unknown; rotate so it faces travel
// Chase camera offsets (in world units), expressed relative to truck heading.
const CAM_BACK = 9               // distance behind the truck
const CAM_UP = 4.5               // height above the truck
const CAM_LOOK_AHEAD = 6         // how far ahead of the truck the camera looks
const CAM_PULLBACK_EXTRA = 10    // additional pull-back applied over the final beat

export function Truck({ progressRef }: { progressRef: RefObject<number> }) {
  const { scene } = useGLTF(TRUCK_URL)
  const model = useMemo(() => scene.clone(), [scene])
  const group = useRef<Group>(null)
  const curve = useMemo(() => buildRoad(), [])
  const camera = useThree(s => s.camera)

  // Scratch vectors reused each frame (no per-frame allocation).
  const camPos = useMemo(() => new Vector3(), [])
  const lookAt = useMemo(() => new Vector3(), [])

  useFrame(() => {
    const g = group.current
    if (!g) return
    const t = progressRef.current
    const { position, tangent } = sampleRoad(curve, t)

    // Place + aim the truck.
    g.position.copy(position)
    g.rotation.y = Math.atan2(tangent.x, tangent.z) + TRUCK_YAW_OFFSET

    // Chase camera: behind the truck along -tangent, raised, looking ahead.
    const pullback = 1 + CAM_PULLBACK_EXTRA * Math.max(0, (t - 0.75) / 0.25)
    camPos.copy(position).addScaledVector(tangent, -CAM_BACK * pullback)
    camPos.y += CAM_UP * pullback // raise the camera in place — no per-frame allocation
    camera.position.lerp(camPos, 0.1) // smoothing so scrubbing doesn't snap
    lookAt.copy(position).addScaledVector(tangent, CAM_LOOK_AHEAD)
    camera.lookAt(lookAt)
  })

  return (
    <group ref={group}>
      <primitive object={model} scale={TRUCK_SCALE} />
    </group>
  )
}

// Preload so the GLB starts fetching as soon as the scene chunk loads.
useGLTF.preload(TRUCK_URL)
