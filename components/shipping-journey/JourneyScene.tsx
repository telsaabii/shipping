import { Suspense, type RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, PerspectiveCamera, Sky } from '@react-three/drei'
import { ACESFilmicToneMapping } from 'three'
import { Truck } from './Truck'
import { SceneProps } from './SceneProps'
import { Plane } from './Plane'

// Dusk / golden-hour palette. The bg + fog share the warm horizon color so the
// far skyline fades into the sky with no hard seam. These are starting points —
// tune in the browser with the user (Task 8).
const HORIZON = '#caa07a' // warm hazy dusk horizon — bg + fog
const SUN_DIR: [number, number, number] = [-30, 5, -12] // low, west; Sky + sun agree

export default function JourneyScene({ progressRef }: { progressRef: RefObject<number> }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]} // cap pixel ratio for high-DPR displays (perf)
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.05, // slight lift so the warm sun glows without clipping
      }}
      className="absolute inset-0"
    >
      <PerspectiveCamera makeDefault fov={50} position={[-40, 6, 20]} near={0.1} far={500} />
      <color attach="background" args={[HORIZON]} />
      <fog attach="fog" args={[HORIZON, 55, 165]} />

      {/* Procedural dusk gradient — low warm sun, hazy horizon. No external file. */}
      <Sky
        distance={450000}
        sunPosition={SUN_DIR}
        turbidity={9}
        rayleigh={2.4}
        mieCoefficient={0.012}
        mieDirectionalG={0.86}
      />

      {/* Key light: low warm sun casting long shadows. Frustum covers the whole
          path (x∈[-38,33], z∈[-9,14]); 2048² keeps the long shadows crisp-ish. */}
      <directionalLight
        position={SUN_DIR}
        intensity={2.4}
        color="#ff9d5c"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-near={0.5}
        shadow-camera-far={220}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
      />

      {/* Fill: cool sky above, warm bounce below — replaces flat ambient so the
          shadowed sides aren't dead. */}
      <hemisphereLight args={['#6a82b0', '#3a2c22', 0.55]} />

      {/* In-memory environment for the clearcoat truck — warmed so its gloss
          catches golden light. No external file/CDN. */}
      <Environment resolution={256}>
        <Lightformer intensity={2.4} position={[-10, 8, -10]} scale={[20, 20, 1]} color="#ffb877" />
        <Lightformer intensity={0.8} position={[10, 5, 10]} scale={[10, 10, 1]} color="#9fb6e0" />
      </Environment>

      <Suspense fallback={null}>
        <Truck progressRef={progressRef} />
        <SceneProps />
        <Plane />
      </Suspense>
    </Canvas>
  )
}
