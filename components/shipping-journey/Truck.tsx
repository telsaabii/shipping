import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, Group, Vector3 } from 'three'
import { buildRoad, sampleRoad } from './road'

const TRUCK_URL = '/models/truck.glb'

// --- TUNED IN THE BROWSER (Task 9) ---
// The GLB is ~591 units long natively (logged bbox). 7.7 / 591 ≈ 0.013 → ~7.7-unit truck.
const TRUCK_SCALE = 0.013
const TRUCK_YAW_OFFSET = Math.PI // model forward axis is unknown; rotate so it faces travel
// Chase camera offsets (in world units), expressed relative to truck heading.
const CAM_BACK = 9               // distance behind the truck
const CAM_UP = 4.5               // height above the truck
const CAM_SIDE = 5               // lateral offset → 3/4 view of the truck's side
const CAM_LOOK_AHEAD = 6         // how far ahead of the truck the camera looks
const CAM_PULLBACK_EXTRA = 10    // additional pull-back applied over the final beat

export function Truck({ progressRef }: { progressRef: RefObject<number> }) {
  const { scene } = useGLTF(TRUCK_URL)
  // Clone, then recenter the model in its own (pre-scale) units so it's centered
  // on X/Z and its base sits at y=0. This makes grounding independent of wherever
  // the GLB's pivot happens to be. The offset is applied inside the scaled group
  // below, so these native-unit shifts scale down with the truck.
  const model = useMemo(() => {
    const m = scene.clone()
    const box = new Box3().setFromObject(m)
    const center = box.getCenter(new Vector3())
    m.position.x -= center.x
    m.position.z -= center.z
    m.position.y -= box.min.y
    return m
  }, [scene])
  const group = useRef<Group>(null)
  const curve = useMemo(() => buildRoad(), [])
  const camera = useThree(s => s.camera)

  // Scratch vectors reused each frame (no per-frame allocation).
  const camPos = useMemo(() => new Vector3(), [])
  const lookAt = useMemo(() => new Vector3(), [])
  const sideVec = useMemo(() => new Vector3(), [])

  useFrame(() => {
    const g = group.current
    if (!g) return
    const t = progressRef.current
    const { position, tangent } = sampleRoad(curve, t)

    // Place + aim the truck.
    g.position.copy(position)
    g.rotation.y = Math.atan2(tangent.x, tangent.z) + TRUCK_YAW_OFFSET

    // Chase camera: behind the truck along -tangent, raised, looking ahead, and
    // offset sideways so we see the truck's 3/4 profile instead of its rear doors.
    const pullback = 1 + CAM_PULLBACK_EXTRA * Math.max(0, (t - 0.75) / 0.25)
    sideVec.set(-tangent.z, 0, tangent.x) // road left-normal in the XZ plane
    camPos.copy(position).addScaledVector(tangent, -CAM_BACK * pullback)
    camPos.addScaledVector(sideVec, CAM_SIDE)
    camPos.y += CAM_UP * pullback // raise the camera in place — no per-frame allocation
    camera.position.lerp(camPos, 0.1) // smoothing so scrubbing doesn't snap
    lookAt.copy(position).addScaledVector(tangent, CAM_LOOK_AHEAD)
    camera.lookAt(lookAt)
  })

  return (
    <group ref={group}>
      {/* Scale wraps the recentering offset so the truck stays centered + grounded. */}
      <group scale={TRUCK_SCALE}>
        <primitive object={model} />
      </group>
    </group>
  )
}

// Preload so the GLB starts fetching as soon as the scene chunk loads.
useGLTF.preload(TRUCK_URL)
