import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Group } from 'three'
import { Model } from './Model'

const PLANE_URL = '/models/airplane.glb'

// --- TUNED IN THE BROWSER (Task 8) ---
const PERIOD = 26 // seconds for one full crossing
const CRUISE_Y = 46 // base altitude
const PLANE_YAW = -Math.PI / 2 // model forward → +x travel direction (tune)

/**
 * Atmospheric air-freight beat: a cargo plane crossing the dusk sky on a slow
 * continuous loop with a gentle bank. High and distant so it reads as ambience,
 * not a focal point. Free-running (no scroll coupling) — the crossing reads well
 * against the gradient sky regardless of beat.
 */
export function Plane() {
  const ref = useRef<Group>(null)

  useFrame(state => {
    const g = ref.current
    if (!g) return
    const u = (state.clock.elapsedTime % PERIOD) / PERIOD // 0..1
    g.position.x = -110 + u * 220 // sweep left → right
    g.position.y = CRUISE_Y + Math.sin(u * Math.PI) * 6 // gentle arc, peaks mid-flight
    g.position.z = -34 + Math.sin(u * Math.PI * 2) * 8 // subtle weave for life
    g.rotation.z = Math.sin(u * Math.PI * 2) * 0.12 // banking roll
  })

  return (
    <group ref={ref}>
      {/* No shadow: it's far above the action; a projected shadow would float oddly. */}
      <Model url={PLANE_URL} targetSize={12} rotationY={PLANE_YAW} castShadow={false} />
    </group>
  )
}

useGLTF.preload(PLANE_URL)
