# Shipping Journey — Scene Refinement Plan & Handoff

> **For the implementing agent:** This is a standalone plan to upgrade the *visuals* of an already-working scroll-driven 3D section. The mechanics (scroll pin, panel cross-fade, truck path-follow, chase camera, fallback) are DONE and committed — **do not rebuild them.** Your job is scenery, lighting, and asset integration. Read the **Handoff** section at the bottom before touching code. Recommended sub-skill to drive execution: `superpowers:subagent-driven-development` or `superpowers:executing-plans`.

---

## Goal

Replace the placeholder primitives (gray-slab "warehouse", floating flat-color boxes, cone "tree") with real low-poly GLB models, build an actual road, and re-light the whole scene as a **dusk / golden-hour** environment so the section looks polished and intentional — matching the quality of the already-good stylized truck.

## Locked creative direction (confirmed with the client)

- **Mood:** Dusk / golden hour — warm low sun, long soft shadows, gradient sky, tuned fog. This is the single biggest visual lever; the current flat dark-navy night is what makes everything look muddy.
- **Scope:** Rich storytelling across the 4 scroll beats (sea + air + land freight).
- **Destination:** Residential — an apartment building ("…to your door").
- **Style anchor:** The existing `delivery_truck_2.glb` — stylized low-poly, smooth-shaded, flat saturated colors, slight gloss. **Every new asset and material must match this.** No photoreal.

### The journey, mapped to the 4 scroll beats

| Beat | Panel copy | Scene |
|---|---|---|
| 0 | "From our dock to your door." | **Origin depot** — `Warehouse.glb` + Kenney industrial buildings/chimneys/tank; truck departs at golden hour. |
| 1 | "What we move, and how." | **Port / container yard** — `Crane.glb` (gantry) over recolored container stacks, `Container Ship.glb` on a water plane (sea freight), `Forklift.glb` + pallets as detail. |
| 2 | "Why shippers choose Prime Shipping." | **Open road** — `Airplane.glb` banking across the dusk sky (air freight); industrial skyline in the distance. |
| 3 | "Delivered. Here's how simple it was." | **Destination** — `Apartment building.glb` (residential), package delivered, soft path to the door. |

---

## Complete asset inventory

All files are already in `public/`. **Licenses:** Kenney kit is CC0 (credit optional). The user fetched the single models from Sketchfab/Poly Pizza — confirm each model's license with the user before public launch and add credits if any are CC-BY (track in a `CREDITS.md`).

### Single hero models — `public/` (root)

| File (current name) | Size | Role | Suggested target world size |
|---|---|---|---|
| `delivery_truck_2.glb` | 538 KB | **The truck (already wired).** Native bbox ≈ 262×255×591. Keep `Truck.tsx` scale `0.013`. | ~7.7 u long (done) |
| `delivery_truck.glb` | 621 KB | Alt 11-mesh truck with separable wheels. **Unused** — only if the client later wants spinning wheels. | — |
| `Warehouse.glb` | **5.1 MB** | Origin depot building (replaces the gray slab). ⚠️ Largest asset — see perf note. | ~16 u wide |
| `Container Red.glb` | 58 KB | Single shipping container → **clone + recolor** into the yard stacks. | ~6 u long |
| `Crane.glb` | 530 KB | Gantry/container crane over the yard. | ~18 u tall |
| `Container Ship.glb` | 198 KB | Cargo ship on the water (sea freight). | ~34 u long |
| `Airplane.glb` | 231 KB | Cargo plane — animated sky flyover (air freight). | ~12 u wingspan |
| `Apartment building.glb` | 1.2 MB | **Destination** (residential). Replaces the cone. | ~14 u tall |
| `Forklift.glb` | 134 KB | Yard ground detail. | ~3 u long |
| `Pallet.glb` | 10 KB | Yard ground detail. | ~1.2 u |
| `Pallet Truck.glb` | 43 KB | Yard ground detail (pallet jack). | ~1.5 u |

### Kenney City Kit Industrial (CC0) — `public/kenney_city-kit-industrial_1.0/Models/GLB format/`

- `building-a.glb` … `building-t.glb` — **20 modular industrial buildings** (factories, warehouses, silos, offices). Use for the depot cluster (beat 0) and the distant industrial skyline (beats 1–2).
- `chimney-basic.glb`, `chimney-small.glb`, `chimney-medium.glb`, `chimney-large.glb` — smokestacks for industrial silhouette.
- `detail-tank.glb` — storage tank.
- Each GLB lives next to a `Textures/` folder. **Verify one Kenney building renders textured** before mass-placing — Kenney "GLB format" exports normally embed the shared colormap, but if a building shows up untextured/white, the colormap PNG in `Textures/` must be co-located or embedded.

### ⚠️ Filename hygiene (do this first — Task 1)

Several files have **spaces and capitals** (`Container Ship.glb`, `Apartment building.glb`, `Pallet Truck.glb`, …) and the Kenney path contains `GLB format/` (space). Spaces break clean `useGLTF('/path')` calls unless URL-encoded. **Task 1 normalizes this** by copying everything you'll use into a clean `public/models/` namespace with kebab-case names. Reference only the clean names in code.

---

## Architecture & current state

The 3D section lives in `components/shipping-journey/`. Render order: `ShippingJourney` (entry, gates on `canUse3D()`, fallback to real sections) → `JourneyExperience` (inner; owns `useJourneyScroll`) → `JourneyScene` (the `<Canvas>`, dynamic `ssr:false`) → `Truck` + `SceneProps`.

**Files you will touch:**
- `road.ts` (39 ln) — `CatmullRomCurve3` + layout anchors (`ROAD_START`, `ROAD_END`, `WAREHOUSE_POS [-38,0,4]`, `PORT_POS [2,0,14]`, `DESTINATION_POS [33,0,-9]`) + `sampleRoad`. **Add road-ribbon geometry here.**
- `JourneyScene.tsx` (34 ln) — `<Canvas>`, camera, bg/fog, lights, in-memory `<Environment>`. **Rework into the dusk environment.**
- `SceneProps.tsx` (52 ln) — current placeholder primitives. **Replace almost entirely** with the GLB-based scene.
- `Truck.tsx` (72 ln) — truck + chase camera. **Add a lateral offset for a 3/4 camera angle** (don't break the path-follow).

**Files you must NOT break (mechanics are done & committed):**
- `useJourneyScroll.ts` — GSAP pin/scrub; writes `progressRef.current` (0..1). The cross-fade is correct (overlapping, no dark seam).
- `ShippingJourney.tsx` — the `JourneyExperience` split is a deliberate fix (the GSAP effect must run only after the pinned section mounts). **Do not move `useJourneyScroll` back into the parent.**
- `panelProgress.ts` / `JourneyPanels.tsx` — panel logic/overlay.

**Invariants to preserve:**
1. `progressRef: RefObject<number>` threads `useJourneyScroll → JourneyExperience → JourneyScene → Truck`. Same instance; don't change the type.
2. The truck/camera read `progressRef.current` each frame in `Truck.tsx`'s `useFrame`. Any new animated prop (plane, ship) can read the same ref or run a free-running loop.
3. `<PerspectiveCamera makeDefault>` must stay so `Truck` can drive the camera.
4. The model-recenter pattern (clone → bbox → center X/Z, base to y=0 → scale inside a wrapper group) is the proven way to ground any GLB regardless of its native pivot — generalize it (Task 2), don't abandon it.

---

## Tasks

### Task 1 — Asset namespace (`public/models/`)

Create a clean, space-free asset folder so code never deals with encoded URLs.

1. `mkdir -p public/models/kenney`
2. Copy + rename the single models:
   - `delivery_truck_2.glb` → `public/models/truck.glb`
   - `Warehouse.glb` → `public/models/warehouse.glb`
   - `Container Red.glb` → `public/models/container.glb`
   - `Crane.glb` → `public/models/crane.glb`
   - `Container Ship.glb` → `public/models/container-ship.glb`
   - `Airplane.glb` → `public/models/airplane.glb`
   - `Apartment building.glb` → `public/models/apartment.glb`
   - `Forklift.glb` → `public/models/forklift.glb`
   - `Pallet.glb` → `public/models/pallet.glb`
   - `Pallet Truck.glb` → `public/models/pallet-truck.glb`
3. Copy the Kenney GLBs you need into `public/models/kenney/` (start with a handful: `building-a/b/c/g/k`, `chimney-medium`, `detail-tank`). If Kenney buildings render untextured, also copy the kit's `Textures/` colormap alongside, or re-export embedded.
4. Update `Truck.tsx`'s `TRUCK_URL` to `/models/truck.glb` (and `useGLTF.preload`).
5. Keep the originals in place for now (don't delete — disk is cheap, and the working tree is already dirty from unrelated parallel edits; minimize churn).
6. `npx tsc --noEmit` stays clean; `npm test` stays green.

**Commit:** `chore(journey): clean public/models asset namespace`

### Task 2 — Reusable `<Model>` normalization component

Generalize the truck's recenter+scale into one component so no asset needs a hand-tuned magic scale. Create `components/shipping-journey/Model.tsx`:

```tsx
import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'

type ModelProps = {
  url: string
  /** Fit the chosen native dimension to this many world units. */
  targetSize?: number
  /** Which native dimension maps to targetSize. Default 'max'. */
  fitAxis?: 'x' | 'y' | 'z' | 'max'
  /** 'base' sits the model on y=0; 'center' centers it. Default 'base'. */
  align?: 'base' | 'center'
  position?: [number, number, number]
  rotationY?: number
  /** Per-instance flat color override (traverses meshes, clones materials). */
  tint?: string
}

export function Model({ url, targetSize, fitAxis = 'max', align = 'base', position = [0, 0, 0], rotationY = 0, tint }: ModelProps) {
  const { scene } = useGLTF(url)
  const { object, scale } = useMemo(() => {
    const obj = scene.clone(true)
    const box = new Box3().setFromObject(obj)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    // Recenter X/Z, drop base to y=0 (native units; scaled by the wrapper below).
    obj.position.x -= center.x
    obj.position.z -= center.z
    obj.position.y -= align === 'base' ? box.min.y : center.y
    if (tint) {
      obj.traverse((o: any) => {
        if (o.isMesh && o.material) {
          o.material = o.material.clone()
          o.material.color?.set(tint)
        }
      })
    }
    const native = fitAxis === 'max' ? Math.max(size.x, size.y, size.z) : size[fitAxis]
    const s = targetSize ? targetSize / native : 1
    return { object: obj, scale: s }
  }, [scene, targetSize, fitAxis, align, tint])

  return (
    <group position={position} rotation-y={rotationY}>
      <group scale={scale}>
        <primitive object={object} />
      </group>
    </group>
  )
}
```

Notes:
- Use `scene.clone(true)` so repeated instances (containers, buildings) don't share/move one object.
- Add `useGLTF.preload('/models/...')` calls at module scope in `SceneProps.tsx` for the heavy ones (`warehouse`, `apartment`, `container-ship`).
- For **many** repeated instances (a big container stack, a skyline of Kenney buildings) prefer drei `<Merged>` / `<Instances>` over many `<Model>` clones, for draw-call/perf reasons.
- Refactor `Truck.tsx` to keep its own recenter (it's coupled to the per-frame group) OR reuse this — but the truck's transform group is special (driven each frame), so leaving `Truck.tsx` as-is is fine.

**Commit:** `feat(journey): reusable Model normalization (recenter + auto-fit + tint)`

### Task 3 — Road ribbon (procedural, in `road.ts` + a `RoadMesh`)

Replace the invisible path with a visible road. Add to `road.ts`:

```ts
import { BufferGeometry, BufferAttribute } from 'three'

/** Triangle-strip ribbon of `width` world units centered on the curve, lying on y≈0. */
export function buildRoadGeometry(curve: CatmullRomCurve3, width = 4, segments = 200): BufferGeometry {
  const half = width / 2
  const positions: number[] = []
  const uvs: number[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t).normalize()
    // Left normal in XZ plane (perpendicular to tangent).
    const nx = -tan.z, nz = tan.x
    positions.push(p.x + nx * half, 0.02, p.z + nz * half)
    positions.push(p.x - nx * half, 0.02, p.z - nz * half)
    uvs.push(0, t * segments, 1, t * segments)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geo.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  // Two triangles per segment quad.
  const index: number[] = []
  for (let i = 0; i < segments; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3
    index.push(a, b, c, b, d, c)
  }
  geo.setIndex(index); geo.computeVertexNormals()
  return geo
}
```

- Render it in a new `RoadMesh.tsx` (or inside `SceneProps`): dark asphalt `meshStandardMaterial` (e.g. `#2b2f36`, roughness ~0.9), `receiveShadow`. Add a thin centerline as a second narrower ribbon (`width≈0.25`, slightly higher y, warm/emissive dashed color) — or skip dashes for v1 and just a solid light center stripe.
- **Add a unit test** `road.test.ts`: ribbon has `(segments+1)*2` vertices, all y ≈ 0.02, geometry index length = `segments*6`.

**Commit:** `feat(journey): procedural road ribbon along the curve`

### Task 4 — Dusk environment (`JourneyScene.tsx`)

This is the highest-impact task. Rework the Canvas environment:

- **Tone mapping:** `gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping }}` and set a warm exposure.
- **Sky / gradient:** use drei `<Sky>` with a low sun (e.g. `sunPosition={[-30, 4, -10]}`, high `turbidity`, warm `rayleigh`/`mieCoefficient`) for a dusk gradient — **no external file** (procedural). Alternatively a custom gradient backdrop (large sphere + vertical gradient) if `<Sky>` reads too blue; tune toward orange horizon.
- **Sun:** one warm `directionalLight` low on the horizon (e.g. color `#ff9d5c`, intensity ~2.2, position `[-25, 12, -8]`), `castShadow` with a tight shadow-camera frustum around the action and `shadow-mapSize=[2048,2048]` for crisp long shadows.
- **Fill:** a `hemisphereLight` (sky `#6a82b0`, ground warm `#3a2c22`, intensity ~0.5) instead of flat ambient.
- **Fog:** color matched to the dusk horizon (e.g. `#caa07a` or a muted warm), tuned so the far skyline fades but the action stays clear (start ~50, end ~160).
- **Truck reflections:** keep the in-memory `<Environment>` (Lightformer children) but warm the tints so the truck's clearcoat catches golden light.
- Move the bg `<color>` to match the fog/horizon so there's no hard seam.

Browser-tune all colors/intensities with the user. Goal: warm, premium, readable.

**Commit:** `feat(journey): dusk / golden-hour lighting + sky + fog`

### Task 5 — Replace SceneProps with the GLB scene (per beat)

Rewrite `SceneProps.tsx` to compose the real models via `<Model>`. Keep the layout anchors from `road.ts`; tune positions/targetSizes in the browser.

- **Ground:** bigger plane (≥400u), dusk-tinted material; add the **water plane** near the port (a plane at y≈-0.05 on the +z side beyond `PORT_POS`, bluish; optionally drei `MeshReflectorMaterial` at low resolution for a dusk reflection — guard perf).
- **Road:** `<RoadMesh/>` from Task 3.
- **Origin (beat 0)** around `WAREHOUSE_POS [-38,0,4]`: `<Model url="/models/warehouse.glb" targetSize={16} .../>` plus 3–5 Kenney buildings + a chimney + tank to form a depot cluster, angled toward the road.
- **Port/yard (beat 1)** around `PORT_POS [2,0,14]`: a `<Model url="/models/crane.glb" targetSize={18}/>` straddling stacked containers; build the stacks by cloning `/models/container.glb` with `tint` from a palette `['#d94f4f','#3f7fbf','#e0a93f','#4fae6f','#b65fb6']` (use `<Merged>`/`<Instances>` if many). `<Model url="/models/container-ship.glb" targetSize={34}/>` on the water behind the yard. Scatter `forklift`/`pallet`/`pallet-truck` at ground level.
- **Air (beat 2):** the plane is its own animated component (Task 6).
- **Destination (beat 3)** around `DESTINATION_POS [33,0,-9]`: `<Model url="/models/apartment.glb" targetSize={14}/>`, a short path/curb to the door, maybe 1–2 smaller Kenney buildings for context. **Remove the cone.**
- **Skyline:** scatter a handful of Kenney buildings + chimneys along the far horizon (behind fog) for depth on beats 1–2.

Add module-scope `useGLTF.preload(...)` for every model URL used.

**Commit:** `feat(journey): GLB depot, container yard, ship, destination scene`

### Task 6 — Cargo-plane flyover (`Plane.tsx`)

A subtle continuous air-freight beat. New component rendered inside `JourneyScene`:
- `<Model url="/models/airplane.glb" targetSize={12}/>` inside a group animated in `useFrame`.
- Fly high (y≈40–60) across the scene on a slow loop with a gentle bank (roll). Optionally bias its visibility/position to beat 2 by reading `progressRef`, or just let it loop continuously — the dusk sky makes a crossing plane read well.
- Keep it slow and distant so it's atmospheric, not distracting.

**Commit:** `feat(journey): cargo-plane sky flyover`

### Task 7 — 3/4 chase camera (`Truck.tsx`)

Right now the camera sits directly behind → we stare at the truck's rear doors. Add a lateral offset so we see the truck's side/profile:
- Compute the road's left-normal in XZ from `tangent` (`nx=-tan.z, nz=tan.x`).
- Add `const CAM_SIDE = 5` and offset `camPos.addScaledVector(sideVec, CAM_SIDE)` (reuse a scratch `Vector3`, no per-frame allocation — keep the existing alloc-free pattern).
- Keep `lookAt` on the truck (slightly ahead). Tune `CAM_SIDE`, `CAM_BACK`, `CAM_UP`, and `CAM_LOOK_AHEAD` in the browser so the truck sits in frame at a flattering 3/4 angle and the journey reads ahead.

**Commit:** `feat(journey): 3/4 chase-camera angle`

### Task 8 — Verification + browser-tuning loop (with the user)

- `npx tsc --noEmit` clean · `npm test` green · `npm run build` passes · R3F/three stay in the lazy `ssr:false` chunk.
- **Browser pass (requires the user):** load `npm run dev`, scroll all 4 beats, and tune: model `targetSize`s, anchor positions, container-stack layout, water extent, plane path, all dusk colors/intensities, and the camera offsets. Iterate on screenshots. Expect 2–4 rounds — this is normal for spatial/lighting work and cannot be done headless.
- **Perf:** watch FPS and initial load. `Warehouse.glb` is 5.1 MB + `Apartment` 1.2 MB; if load/jank is bad, consider draco/meshopt compression (`gltf-transform optimize`) into `public/models/`, lower `dpr` cap, fewer Kenney instances, or `MeshReflectorMaterial` off. Log a note if you cap anything.

**Commit:** `chore(journey): scene tuning + perf pass`

---

## Risks & gotchas (read before coding)

1. **Filenames with spaces** — handled by Task 1's `public/models/` copy. Never `useGLTF('/Container Ship.glb')` directly.
2. **`npm run lint` is broken in this environment** (the `.bin/eslint` shim can't resolve its own `package.json` — pre-existing, not your fault). Rely on `npx tsc --noEmit` + `npm test`. The Turbopack `npm run build` passes and does not choke on it.
3. **`tsconfig.json` has no `noUnusedLocals`** but the build still wants clean code — remove unused imports (e.g. don't leave `ROAD_START`/`ROAD_END` imported if unused).
4. **R3F v9 JSX augmentation** — any file using intrinsic `<mesh>`/`<group>` etc. that does NOT import from `@react-three/fiber` needs `import type {} from '@react-three/fiber'` to type-check (see top of `SceneProps.tsx`). Files importing `Canvas`/`useFrame` get it for free.
5. **Kenney textures** — verify one Kenney building renders textured before mass-placing (see Task 1.3).
6. **Dirty working tree (NOT yours):** the repo currently has unrelated uncommitted parallel edits — deletions of `components/sections/Coverage.*`, `FinalCta.*`, `coverage/OriginCard.*`, `coverage/WorldMap.*`, and edits to `app/page.tsx`, `Navbar.*`, `config/clients/prime-shipping.ts`, `hero-poster.webp`. **These are not part of this work — do not touch, stage, or commit them.** Stage only your journey files explicitly (never `git add -A`). If `npm test` count looks off, it's because those deleted test files aren't on disk — ignore.
7. **Don't regress the mechanics** — the GSAP-on-3D-path fix (the `JourneyExperience` split in `ShippingJourney.tsx`) and the overlapping panel cross-fade in `useJourneyScroll.ts` were hard-won. Leave them alone.
8. **It's a client demo, desktop-3D-only.** Fallback (mobile/reduced-motion/no-WebGL → real `Services/WhyUs/HowItWorks` sections) must keep working. Test by narrowing <768px or enabling reduce-motion.

## Commands

```bash
npm run dev          # http://localhost:3000 — the journey section is between Hero/TrustStrip and the rest
npx tsc --noEmit     # type-check (primary gate; lint is broken here)
npm test             # vitest (unit + a11y) single run
npm run build        # Next 16 Turbopack production build
```

---

## Handoff to a fresh agent

**You are picking up a working feature to make it look good.** Context you need:

- **Branch:** `shipping-landing-page`. The scroll-driven journey is implemented and committed (last journey commits include `6bf2aed` GSAP fix, `59aedab` truck scale/ground). Don't re-implement mechanics.
- **What works today:** scroll pins the section and scrubs a 4-panel cross-fade; the truck drives the curve and a chase camera follows with an end pull-back; capable desktops get 3D, everyone else gets the real `Services/WhyUs/HowItWorks` sections. The truck looks great; everything around it is placeholder primitives.
- **Your mandate:** Tasks 1–8 above — clean asset namespace, a reusable `<Model>` loader, a real road, a dusk re-light, GLB-based depot/yard/ship/destination, a plane flyover, a 3/4 camera, then a browser-tuning pass with the user.
- **All assets are already in `public/`** — see the **Complete asset inventory** above (11 single GLBs at root + the CC0 Kenney `kenney_city-kit-industrial_1.0` kit with 25 GLBs). Nothing else needs fetching.
- **How to verify:** `npx tsc --noEmit` + `npm test` + `npm run build` for gates; `npm run dev` + scroll for the visual loop. Lint is broken in this env — don't rely on it.
- **Working style:** small commits per task, journey files only (the tree has unrelated parallel edits — Gotcha #6 — leave them). The visual layout/lighting/camera all need a **browser tuning loop with the user** (screenshots → adjust constants); the `<Model>` auto-fit + bbox-logging make this fast. Suggested target world-sizes per asset are in the inventory table as starting points.
- **Definition of done:** all 4 beats read as a cohesive dusk shipping journey (depot → port w/ ship + crane → plane flyover → delivered to an apartment), road visible under the truck, no floating boxes / cone / gray slab, ~60fps on desktop, gates green, fallback intact.
