// Activates R3F's JSX augmentation for intrinsic elements (<mesh>, <boxGeometry>, …).
// Type-only so it's fully erased at runtime — the Canvas already loads fiber.
import type {} from '@react-three/fiber'
import { WAREHOUSE_POS, PORT_POS, DESTINATION_POS, ROAD_START, ROAD_END } from './road'

const CONTAINER_COLORS = ['#d94f4f', '#3f7fbf', '#e0a93f', '#4fae6f']

export function SceneProps() {
  return (
    <group>
      {/* Ground */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#10243d" />
      </mesh>

      {/* Warehouse — box body + slab roof */}
      <group position={WAREHOUSE_POS}>
        <mesh position={[0, 3, 0]} castShadow>
          <boxGeometry args={[10, 6, 8]} />
          <meshStandardMaterial color="#c9d4e0" />
        </mesh>
        <mesh position={[0, 6.3, 0]} castShadow>
          <boxGeometry args={[10.6, 0.6, 8.6]} />
          <meshStandardMaterial color="#8a99ab" />
        </mesh>
      </group>

      {/* Port — stacked shipping containers */}
      <group position={PORT_POS}>
        {[0, 1, 2, 3].map(i => (
          <mesh key={i} position={[(i % 2) * 6.2 - 3, Math.floor(i / 2) * 2.6 + 1.3, 0]} castShadow>
            <boxGeometry args={[6, 2.5, 2.4]} />
            <meshStandardMaterial color={CONTAINER_COLORS[i]} metalness={0.1} roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Destination marker — pin cone */}
      <group position={DESTINATION_POS}>
        <mesh position={[0, 5, 0]} castShadow>
          <coneGeometry args={[1.6, 4, 6]} />
          <meshStandardMaterial color="#4fd2c2" emissive="#1f8f80" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 2.4, 6]} />
          <meshStandardMaterial color="#2f6f66" />
        </mesh>
      </group>

      {/* Subtle endpoints markers so the road reads as start→end (debug-friendly, low cost) */}
      <mesh position={ROAD_START}><sphereGeometry args={[0.4]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={ROAD_END}><sphereGeometry args={[0.4]} /><meshStandardMaterial color="#ffffff" /></mesh>
    </group>
  )
}
