import { Suspense, type RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, PerspectiveCamera } from '@react-three/drei'
import { Truck } from './Truck'
import { SceneProps } from './SceneProps'

export default function JourneyScene({ progressRef }: { progressRef: RefObject<number> }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}               // cap pixel ratio for high-DPR displays (perf)
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="absolute inset-0"
    >
      <PerspectiveCamera makeDefault fov={50} position={[-40, 6, 20]} near={0.1} far={500} />
      <color attach="background" args={['#0a1d34']} />
      <fog attach="fog" args={['#0a1d34', 60, 140]} />

      <ambientLight intensity={0.4} />
      <directionalLight position={[20, 30, 10]} intensity={1.2} castShadow />

      {/* In-memory environment for the clearcoat truck — no external file/CDN. */}
      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 10, -10]} scale={[20, 20, 1]} />
        <Lightformer intensity={1} position={[-10, 5, 10]} scale={[10, 10, 1]} color="#9fd0ff" />
      </Environment>

      <Suspense fallback={null}>
        <Truck progressRef={progressRef} />
      </Suspense>
      <SceneProps />
    </Canvas>
  )
}
