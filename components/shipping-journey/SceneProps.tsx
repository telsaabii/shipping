// Activates R3F's JSX augmentation for intrinsic elements (<mesh>, <group>, …).
// Type-only so it's fully erased at runtime — the Canvas already loads fiber.
import type {} from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Model } from './Model'
import { RoadMesh } from './RoadMesh'
import { WAREHOUSE_POS, PORT_POS, DESTINATION_POS } from './road'

// --- Asset URLs (clean namespace from Task 1) ---
const M = {
  warehouse: '/models/warehouse.glb',
  crane: '/models/crane.glb',
  container: '/models/container.glb',
  ship: '/models/container-ship.glb',
  apartment: '/models/apartment.glb',
  forklift: '/models/forklift.glb',
  pallet: '/models/pallet.glb',
  palletTruck: '/models/pallet-truck.glb',
} as const
const K = (name: string) => `/models/kenney/${name}.glb`

// ─────────────────────────────────────────────────────────────────────────────
// Layout — every position / targetSize here is a browser-tuning knob (Task 8).
// World axes: x runs depot(−)→destination(+), z is depth (port/sea on +z).
// ─────────────────────────────────────────────────────────────────────────────

// Beat 0 — depot cluster around the warehouse, angled toward the road.
const DEPOT_BUILDINGS: { url: string; pos: [number, number, number]; size: number; ry?: number }[] = [
  { url: K('building-b'), pos: [-46, 0, -2], size: 9, ry: 0.5 },
  { url: K('building-g'), pos: [-48, 0, 8], size: 7, ry: -0.3 },
  { url: K('building-k'), pos: [-40, 0, 12], size: 6, ry: 0.2 },
  { url: K('detail-tank'), pos: [-33, 0, 13], size: 5 },
  { url: K('chimney-medium'), pos: [-44, 0, 14], size: 9 },
]

// Beat 1 — container yard. Two rows on the ground + a stacked tier, recolored.
const CONTAINER_PALETTE = ['#d94f4f', '#3f7fbf', '#e0a93f', '#4fae6f', '#b65fb6']
const CONTAINER_SIZE = 6.5
const CONTAINERS: { pos: [number, number, number]; tint: string; ry?: number }[] = [
  // ground row
  { pos: [-3, 0, 18], tint: CONTAINER_PALETTE[0] },
  { pos: [-3, 0, 21.6], tint: CONTAINER_PALETTE[1] },
  { pos: [4, 0, 18], tint: CONTAINER_PALETTE[2] },
  { pos: [4, 0, 21.6], tint: CONTAINER_PALETTE[3] },
  // stacked tier
  { pos: [-3, 2.7, 18], tint: CONTAINER_PALETTE[4] },
  { pos: [4, 2.7, 21.6], tint: CONTAINER_PALETTE[1] },
]
// Yard ground detail.
const YARD_DETAIL: { url: string; pos: [number, number, number]; size: number; ry?: number }[] = [
  { url: M.forklift, pos: [8, 0, 15], size: 3, ry: -1.2 },
  { url: M.pallet, pos: [10, 0, 16.5], size: 1.2 },
  { url: M.palletTruck, pos: [11, 0, 14], size: 1.6, ry: 0.8 },
]

// Beat 1 — distant industrial skyline across the far depth, fading into fog.
const SKYLINE: { url: string; pos: [number, number, number]; size: number; ry?: number }[] = [
  { url: K('building-a'), pos: [-15, 0, 60], size: 14, ry: 0.4 },
  { url: K('building-c'), pos: [2, 0, 72], size: 16 },
  { url: K('chimney-medium'), pos: [16, 0, 66], size: 18 },
  { url: K('building-b'), pos: [30, 0, 78], size: 15, ry: -0.5 },
  { url: K('building-g'), pos: [-32, 0, 70], size: 13 },
]

export function SceneProps() {
  return (
    <group>
      {/* Ground — large dusk-tinted plane catching the long shadows. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color="#6f6253" roughness={1} />
      </mesh>

      {/* Sea on the +z side, behind the yard — glossy so it catches the warm sky. */}
      <mesh rotation-x={-Math.PI / 2} position={[6, -0.08, 70]}>
        <planeGeometry args={[320, 180]} />
        <meshStandardMaterial color="#395f80" metalness={0.6} roughness={0.28} />
      </mesh>

      {/* Visible asphalt road under the truck. */}
      <RoadMesh />

      {/* Beat 0 — Origin depot. Pulled back/left of the anchor so it frames the
          opening shot as a backdrop instead of clipping the camera. */}
      <Model
        url={M.warehouse}
        targetSize={15}
        position={[WAREHOUSE_POS[0] - 6, 0, WAREHOUSE_POS[2] - 7]}
        rotationY={0.5}
        receiveShadow
      />
      {DEPOT_BUILDINGS.map((b, i) => (
        <Model key={`depot-${i}`} url={b.url} targetSize={b.size} position={b.pos} rotationY={b.ry} receiveShadow />
      ))}

      {/* Beat 1 — Port / container yard, straddling the stacks at the port anchor. */}
      <Model url={M.crane} targetSize={18} position={[PORT_POS[0] - 1, 0, PORT_POS[2] + 6]} rotationY={Math.PI / 2} />
      {CONTAINERS.map((c, i) => (
        <Model
          key={`cont-${i}`}
          url={M.container}
          targetSize={CONTAINER_SIZE}
          position={c.pos}
          rotationY={c.ry}
          tint={c.tint}
        />
      ))}
      {YARD_DETAIL.map((d, i) => (
        <Model key={`yard-${i}`} url={d.url} targetSize={d.size} position={d.pos} rotationY={d.ry} />
      ))}
      {/* Sea freight — container ship sitting in the water behind the yard. */}
      <Model url={M.ship} targetSize={34} position={[8, -0.4, 46]} rotationY={-0.4} />

      {/* Distant industrial skyline for depth (fades into fog). */}
      {SKYLINE.map((b, i) => (
        <Model key={`sky-${i}`} url={b.url} targetSize={b.size} position={b.pos} rotationY={b.ry} />
      ))}

      {/* Beat 3 — Destination: residential apartment "…to your door". */}
      <Model url={M.apartment} targetSize={14} position={DESTINATION_POS} rotationY={-0.6} receiveShadow />
      {/* Short curb / path from the road up to the door. */}
      <mesh rotation-x={-Math.PI / 2} position={[31, 0.03, -6]} receiveShadow>
        <planeGeometry args={[2.2, 7]} />
        <meshStandardMaterial color="#9a9088" roughness={0.95} />
      </mesh>
      {/* Two smaller neighbours for residential context. */}
      <Model url={K('building-k')} targetSize={9} position={[41, 0, -14]} rotationY={0.4} receiveShadow />
      <Model url={K('building-g')} targetSize={8} position={[28, 0, -18]} rotationY={-0.2} receiveShadow />
    </group>
  )
}

// Preload every model so GLBs start fetching as soon as the scene chunk loads.
;[
  M.warehouse,
  M.crane,
  M.container,
  M.ship,
  M.apartment,
  M.forklift,
  M.pallet,
  M.palletTruck,
  K('building-a'),
  K('building-b'),
  K('building-c'),
  K('building-g'),
  K('building-k'),
  K('chimney-medium'),
  K('detail-tank'),
].forEach(url => useGLTF.preload(url))
