# Shipping Journey (Scroll-Driven 3D Section) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop-only, scroll-driven "Shipping Journey" section where a 3D delivery truck drives along a curved road while a chase camera follows and four HTML panels (Services → Why Us → How It Works → Delivery/CTA) fade in across scroll progress.

**Architecture:** A single `'use client'` entry component (`ShippingJourney`) gates on the existing `canUse3D()` rule. On capable desktops it renders a GSAP-`ScrollTrigger`-pinned section containing a lazily-imported React Three Fiber `<Canvas>` (truck + road + low-poly scene) and an absolutely-positioned HTML panel overlay. ScrollTrigger owns a scrubbed timeline that both (a) animates the panels' opacity declaratively and (b) writes scroll progress into a plain ref that `useFrame` reads each frame to move the truck and chase camera. When 3D is unavailable (mobile, reduced-motion, no-WebGL) it falls back to the existing `<Services/> <WhyUs/> <HowItWorks/>` section components — a free safety net so the demo never looks broken if opened on a laptop or phone.

**Tech Stack:** Next.js 16 (app router) · React 19.2 · TypeScript · Three.js 0.184 · `@react-three/fiber@9` · `@react-three/drei@10` · `gsap@3.15` + `@gsap/react@2` (`useGSAP`). Tested with Vitest + jsdom (3D is mocked; pure logic is unit-tested).

---

## Context You Need Before Starting

**This is a client demo, not production.** There is no prod deployment. The bar is "looks impressive and runs glass-smooth when screen-shared or handed to the client as a link." Optimize for visual polish and zero jank on a good desktop; the fallback exists only so a phone/laptop doesn't show a blank gap.

**Decisions already made (do not re-litigate — they came out of a grilling session):**

1. **Scope:** This section REPLACES the three *contiguous* sections `<Services/>`, `<WhyUs/>`, `<HowItWorks/>` in `app/page.tsx`. It does NOT replace `Coverage`, `Stats`, or `FinalCta` (those sit after, and `FinalCta` owns the real `#quote` CTA). Panel 4 ("delivery complete / CTA") is a visual lead-in to the existing `FinalCta`, not a replacement for it.
2. **Truck model:** Use `/public/delivery_truck_2.glb`. It is a single merged mesh (`Object_2`) with `KHR_materials_clearcoat` — it cannot have separately-rotating wheels, and that's fine because the chase camera rarely shows the contact patch. Do NOT attempt wheel rotation. (`/public/delivery_truck.glb` is the 11-mesh alternative kept only if the client later asks for spinning wheels — out of scope here.)
3. **Camera:** Chase cam — follows behind/above the truck along the curve, gentle pull-back on the final beat. The camera is the "wow," not truck realism.
4. **Lighting:** Use a drei `<Environment>` built from in-memory `<Lightformer>` children (NO external HDR file, NO CDN fetch — reliability during a live demo). Plus one directional + ambient light.
5. **Fallback:** Desktop-3D-only is acceptable, but we still wire the ~free fallback to the existing section components so nothing is blank on mobile/reduced-motion.

**Codebase conventions you must follow:**

- **Config-driven copy.** Components never hardcode marketing strings; they import `activeConfig`. Panel content comes from `c.services`, `c.valueProps`, `c.howItWorks`, `c.finalCta`. (`import { activeConfig as c } from '@/config/active'`.) Confirmed config shapes:
  - `c.services: { icon: string; title: string; blurb: string }[]`
  - `c.valueProps: { icon: string; title: string; text: string }[]`  ← this is the "Why Us" data
  - `c.howItWorks: { step: number; title: string; text: string; icon: string }[]`
  - `c.finalCta: { heading: string; primary: { label: string; href: string }; whatsapp: string }`
  - `c.company: { name: string; ... }`
- **Path alias:** `@/` → project root (works in `tsconfig.json` and `vitest.config.ts`).
- **The existing WebGL hero** (`components/sections/Hero.tsx`) uses `react-globe.gl`. It contains a local `canUse3D()` helper — Task 1 extracts that into a shared `lib/canUse3D.ts`; **do not** rewrite the Hero's globe.
- **Icons** in config are Lucide icon names as strings; resolve via `import * as Icons from 'lucide-react'` then `Icons[name] ?? fallback` (see `components/sections/Services.tsx` for the exact pattern).
- **Dynamic import with `ssr: false`** is only allowed inside a `'use client'` component in the Next 16 app router. `ShippingJourney` is a client component, so this is fine.

**Commands** (run from repo root `/Users/tel/Documents/shipping`):
- `npm run dev` — dev server at http://localhost:3000
- `npx vitest run path/to/file.test.tsx` — single test file
- `npm test` — full unit + a11y suite (single run)
- `npx tsc --noEmit` — type-check
- `npm run build` — production build

---

## File Structure

```
lib/
  canUse3D.ts                         # (new) shared 3D-capability gate, extracted from Hero
components/shipping-journey/
  ShippingJourney.tsx                 # (new) 'use client' entry: gate → journey OR fallback sections
  useJourneyScroll.ts                 # (new) useGSAP: pin + scrubbed timeline + progress ref
  journeyPanels.ts                    # (new) pure: panelForProgress() + panel content selectors
  JourneyPanels.tsx                   # (new) the 4 HTML overlay panels (config-sourced copy)
  road.ts                             # (new) CatmullRomCurve3 + scene layout constants (pure)
  JourneyScene.tsx                    # (new) <Canvas> + lights + Environment + compose Truck/SceneProps
  Truck.tsx                           # (new) useGLTF truck #2, orient, follow curve, drive chase cam
  SceneProps.tsx                      # (new) low-poly warehouse / port containers / destination marker / ground
app/
  page.tsx                            # (modify) replace <Services/><WhyUs/><HowItWorks/> with <ShippingJourney/>
components/shipping-journey/__tests__/
  journeyPanels.test.ts               # (new) panelForProgress thresholds
  road.test.ts                        # (new) curve endpoints + sampling sanity
  ShippingJourney.test.tsx            # (new) fallback renders existing sections when !use3D
vitest.setup.ts                       # (modify) stub WebGL/ResizeObserver if a test mounts the scene (it won't — scene is mocked)
```

**Why this split:** Pure logic (`road.ts`, `journeyPanels.ts`) is isolated from anything WebGL so it's unit-testable in jsdom. The `<Canvas>` subtree (`JourneyScene`, `Truck`, `SceneProps`) is visual-only and verified in the browser, mirroring how the repo already treats `Globe` (mocked in tests). The scroll wiring (`useJourneyScroll`) is separated from rendering so the timeline/pin logic is readable in isolation.

---

## Task 1: Install dependencies + extract shared `canUse3D`

**Files:**
- Modify: `package.json` (via npm)
- Create: `lib/canUse3D.ts`
- Test: `lib/__tests__/canUse3D.test.ts`

- [ ] **Step 1: Install the four packages at known-compatible versions**

Run:
```bash
npm install gsap@3.15.0 @gsap/react@2.1.2 @react-three/fiber@9.6.1 @react-three/drei@10.7.7
```
Expected: installs without peer-dependency errors. (`@react-three/fiber@9` requires `react >=19 <19.3`; this repo is on 19.2.4 ✓.)

- [ ] **Step 2: Verify the install did not break the build graph**

Run: `npx tsc --noEmit`
Expected: PASS (no new type errors). If R3F pulls a conflicting `@types/three`, it should match the existing `@types/three@^0.184.1` — do not downgrade three.

- [ ] **Step 3: Write the failing test for the shared gate**

Create `lib/__tests__/canUse3D.test.ts`:
```ts
import { describe, it, expect, vi, afterEach } from 'vitest'
import { canUse3D } from '@/lib/canUse3D'

function stub({ reduce = false, width = 1280, webgl = true }) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? reduce : false,
  }))
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true })
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    if (tag === 'canvas') return { getContext: () => (webgl ? {} : null) } as unknown as HTMLCanvasElement
    return document.createElement.wrappedMethod?.(tag) ?? ({} as HTMLElement)
  }) as typeof document.createElement)
}

afterEach(() => vi.restoreAllMocks())

describe('canUse3D', () => {
  it('is true on a wide desktop with webgl and no reduced-motion', () => {
    stub({}); expect(canUse3D()).toBe(true)
  })
  it('is false when prefers-reduced-motion is set', () => {
    stub({ reduce: true }); expect(canUse3D()).toBe(false)
  })
  it('is false below 768px', () => {
    stub({ width: 640 }); expect(canUse3D()).toBe(false)
  })
  it('is false when webgl is unavailable', () => {
    stub({ webgl: false }); expect(canUse3D()).toBe(false)
  })
})
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npx vitest run lib/__tests__/canUse3D.test.ts`
Expected: FAIL — `Cannot find module '@/lib/canUse3D'`.

- [ ] **Step 5: Implement the shared gate (identical logic to Hero's local copy)**

Create `lib/canUse3D.ts`:
```ts
// Shared 3D-capability gate. Mirrors the rule used by the hero globe:
// WebGL present, viewport >= 768px, and prefers-reduced-motion off.
export function canUse3D(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.innerWidth < 768) return false
  try {
    return !!document.createElement('canvas').getContext('webgl')
  } catch {
    return false
  }
}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run lib/__tests__/canUse3D.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json lib/canUse3D.ts lib/__tests__/canUse3D.test.ts
git commit -m "feat(journey): add R3F+GSAP deps and shared canUse3D gate"
```

> Note: `components/sections/Hero.tsx` keeps its own inline `canUse3D` — leave it untouched to avoid regressing the working globe. (Optional DRY cleanup later: have Hero import this; out of scope for the demo.)

---

## Task 2: Panel-progress logic (pure)

**Files:**
- Create: `components/shipping-journey/journeyPanels.ts`
- Test: `components/shipping-journey/__tests__/journeyPanels.test.ts`

- [ ] **Step 1: Write the failing test**

Create `components/shipping-journey/__tests__/journeyPanels.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { panelForProgress, PANEL_COUNT } from '@/components/shipping-journey/journeyPanels'

describe('panelForProgress', () => {
  it('maps scroll progress to one of four panels', () => {
    expect(panelForProgress(0)).toBe(0)
    expect(panelForProgress(0.1)).toBe(0)
    expect(panelForProgress(0.25)).toBe(1)
    expect(panelForProgress(0.49)).toBe(1)
    expect(panelForProgress(0.5)).toBe(2)
    expect(panelForProgress(0.74)).toBe(2)
    expect(panelForProgress(0.75)).toBe(3)
    expect(panelForProgress(1)).toBe(3)
  })
  it('clamps out-of-range input', () => {
    expect(panelForProgress(-5)).toBe(0)
    expect(panelForProgress(99)).toBe(3)
  })
  it('exposes the panel count', () => {
    expect(PANEL_COUNT).toBe(4)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/shipping-journey/__tests__/journeyPanels.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the pure logic**

Create `components/shipping-journey/journeyPanels.ts`:
```ts
export const PANEL_COUNT = 4

// Four equal scroll quarters → panel index 0..3.
export function panelForProgress(p: number): number {
  const clamped = Math.min(1, Math.max(0, p))
  return Math.min(PANEL_COUNT - 1, Math.floor(clamped * PANEL_COUNT))
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run components/shipping-journey/__tests__/journeyPanels.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add components/shipping-journey/journeyPanels.ts components/shipping-journey/__tests__/journeyPanels.test.ts
git commit -m "feat(journey): panel-progress mapping"
```

---

## Task 3: Road curve + scene layout (pure)

**Files:**
- Create: `components/shipping-journey/road.ts`
- Test: `components/shipping-journey/__tests__/road.test.ts`

The truck path is a CatmullRomCurve3 in the XZ plane (Y up). Start = warehouse, mid ≈ port, end = destination. These constants are also consumed by `SceneProps` so props sit on the path.

- [ ] **Step 1: Write the failing test**

Create `components/shipping-journey/__tests__/road.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { Vector3 } from 'three'
import { buildRoad, ROAD_START, ROAD_END, sampleRoad } from '@/components/shipping-journey/road'

describe('road', () => {
  it('starts at ROAD_START and ends at ROAD_END', () => {
    const curve = buildRoad()
    expect(curve.getPointAt(0).distanceTo(new Vector3(...ROAD_START))).toBeLessThan(0.001)
    expect(curve.getPointAt(1).distanceTo(new Vector3(...ROAD_END))).toBeLessThan(0.001)
  })
  it('stays on the ground plane (y ~ 0)', () => {
    const curve = buildRoad()
    for (let t = 0; t <= 1; t += 0.1) {
      expect(Math.abs(curve.getPointAt(t).y)).toBeLessThan(0.5)
    }
  })
  it('sampleRoad returns a position and a normalized tangent', () => {
    const { position, tangent } = sampleRoad(buildRoad(), 0.5)
    expect(position).toBeInstanceOf(Vector3)
    expect(tangent.length()).toBeCloseTo(1, 3)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/shipping-journey/__tests__/road.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the curve + layout**

Create `components/shipping-journey/road.ts`:
```ts
import { CatmullRomCurve3, Vector3 } from 'three'

// World-space layout. The truck drives from warehouse (start) past the port
// (mid) to the destination marker (end). All Y ~ 0 so the truck sits on the
// ground plane. Tuned for a chase camera ~8 units back, ~4 up.
export const ROAD_START: [number, number, number] = [-30, 0, 10]
export const ROAD_END: [number, number, number] = [30, 0, -8]

// Scene-prop anchor points (consumed by SceneProps so they sit along the path).
export const WAREHOUSE_POS: [number, number, number] = [-34, 0, 12]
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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run components/shipping-journey/__tests__/road.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add components/shipping-journey/road.ts components/shipping-journey/__tests__/road.test.ts
git commit -m "feat(journey): road curve and scene layout constants"
```

---

## Task 4: HTML panel overlay (config-sourced copy)

**Files:**
- Create: `components/shipping-journey/JourneyPanels.tsx`

The four panels are absolutely positioned, stacked, all in the DOM at once (GSAP fades them via opacity in Task 6). Each carries a `data-panel` index and the `journey-panel` class the timeline targets. Copy comes from `activeConfig`. Panels start at `opacity: 0` except panel 0 (so the first beat is visible before any scroll). `pointer-events` are off so the canvas/scroll isn't blocked, except on interactive elements (the CTA).

- [ ] **Step 1: Implement the panel overlay**

Create `components/shipping-journey/JourneyPanels.tsx`:
```tsx
import * as Icons from 'lucide-react'
import type { ComponentType } from 'react'
import { activeConfig as c } from '@/config/active'

type IconCmp = ComponentType<{ className?: string }>
const icon = (name: string, fallback: IconCmp): IconCmp =>
  (Icons as unknown as Record<string, IconCmp>)[name] ?? fallback

function Panel({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div
      data-panel={index}
      className="journey-panel pointer-events-none absolute inset-0 flex items-center"
      style={{ opacity: index === 0 ? 1 : 0 }}
    >
      <div className="mx-auto w-full max-w-7xl px-6">
        <div className="max-w-md rounded-2xl bg-[var(--navy-900)]/70 p-8 backdrop-blur-md">
          {children}
        </div>
      </div>
    </div>
  )
}

export function JourneyPanels() {
  return (
    <div aria-hidden className="absolute inset-0 z-10">
      {/* 0 — Intro / pickup */}
      <Panel index={0}>
        <p className="text-xs uppercase tracking-widest text-[var(--sky-300)]">The journey</p>
        <h2 className="mt-3 font-heading text-4xl font-extrabold">From our dock to your door.</h2>
        <p className="mt-4 text-white/70">Follow a shipment with {c.company.name}, every leg of the way.</p>
      </Panel>

      {/* 1 — Services */}
      <Panel index={1}>
        <h2 className="font-heading text-3xl font-extrabold">What we move, and how.</h2>
        <ul className="mt-5 space-y-3">
          {c.services.slice(0, 4).map(s => {
            const I = icon(s.icon, Icons.Package)
            return (
              <li key={s.title} className="flex gap-3">
                <I className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sky-300)]" />
                <span><b className="font-heading">{s.title}.</b> <span className="text-white/60">{s.blurb}</span></span>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* 2 — Why Us */}
      <Panel index={2}>
        <h2 className="font-heading text-3xl font-extrabold">Why shippers choose {c.company.name}.</h2>
        <ul className="mt-5 space-y-3">
          {c.valueProps.slice(0, 3).map(v => {
            const I = icon(v.icon, Icons.Check)
            return (
              <li key={v.title} className="flex gap-3">
                <I className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sky-300)]" />
                <span><b className="font-heading">{v.title}.</b> <span className="text-white/60">{v.text}</span></span>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* 3 — How it works / delivery complete + CTA lead-in */}
      <Panel index={3}>
        <h2 className="font-heading text-3xl font-extrabold">Delivered. Here's how simple it was.</h2>
        <ol className="mt-5 space-y-2">
          {c.howItWorks.map(s => (
            <li key={s.step} className="flex gap-3 text-white/70">
              <span className="font-heading font-extrabold text-[var(--sky-300)]">{s.step}</span>
              <span><b className="text-white">{s.title}.</b> {s.text}</span>
            </li>
          ))}
        </ol>
        <a
          href={c.finalCta.primary.href}
          className="pointer-events-auto mt-6 inline-flex rounded-full bg-[var(--sky-500)] px-6 py-3 font-heading font-bold text-[var(--navy-900)]"
        >
          {c.finalCta.primary.label}
        </a>
      </Panel>
    </div>
  )
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/shipping-journey/JourneyPanels.tsx
git commit -m "feat(journey): config-sourced HTML panel overlay"
```

> Verification of panel *copy* happens in the browser in Task 9 — there's no unit test here because it's static JSX reading config. The headings double as the "is config wired" check.

---

## Task 5: Low-poly scene props

**Files:**
- Create: `components/shipping-journey/SceneProps.tsx`

Pure R3F primitives (warehouse, stacked port containers, destination marker, ground plane). Positioned from `road.ts` constants. No textures — flat-shaded `meshStandardMaterial` lit by the Environment from Task 9.

- [ ] **Step 1: Implement scene props**

Create `components/shipping-journey/SceneProps.tsx`:
```tsx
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
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/shipping-journey/SceneProps.tsx
git commit -m "feat(journey): low-poly scene props"
```

---

## Task 6: Scroll wiring — pin, scrubbed timeline, progress ref

**Files:**
- Create: `components/shipping-journey/useJourneyScroll.ts`

This hook owns ALL GSAP. It uses `useGSAP` (from `@gsap/react`) so setup runs once and cleans up automatically under React 19 strict-mode double-mount and dev hot-reload — this is the #1 defense against duplicate ScrollTriggers and orphaned pin-spacers. It:
1. Pins the section for a fixed scroll distance.
2. Builds a scrubbed timeline that cross-fades the four `.journey-panel` elements.
3. Writes normalized progress (0..1) into a ref on every update, for `useFrame` to read.

- [ ] **Step 1: Implement the hook**

Create `components/shipping-journey/useJourneyScroll.ts`:
```ts
import { useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Total pinned scroll distance in px. ~1000px per beat feels deliberate without dragging.
const SCROLL_DISTANCE = 4000

export function useJourneyScroll(): {
  containerRef: RefObject<HTMLDivElement | null>
  progressRef: RefObject<number>
} {
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)

  useGSAP(
    () => {
      const el = containerRef.current
      if (!el) return
      const panels = gsap.utils.toArray<HTMLElement>('.journey-panel', el)

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: `+=${SCROLL_DISTANCE}`,
          pin: true,
          scrub: 1,
          onUpdate: self => {
            progressRef.current = self.progress
          },
        },
      })

      // Cross-fade panels across four equal segments. Panel 0 is already visible;
      // each subsequent panel fades in as the previous fades out.
      const seg = 1 / panels.length
      panels.forEach((panel, i) => {
        if (i > 0) tl.to(panels[i - 1], { opacity: 0, duration: seg * 0.4 }, (i - 1) * seg + seg * 0.6)
        if (i > 0) tl.to(panel, { opacity: 1, duration: seg * 0.4 }, i * seg)
      })
    },
    { scope: containerRef }
  )

  return { containerRef, progressRef }
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/shipping-journey/useJourneyScroll.ts
git commit -m "feat(journey): GSAP pin + scrubbed panel timeline + progress ref"
```

> No unit test: `ScrollTrigger` needs real layout (scroll height, getBoundingClientRect) absent in jsdom. Verified in the browser in Task 9.

---

## Task 7: Truck — load GLB, orient to path, drive chase camera

**Files:**
- Create: `components/shipping-journey/Truck.tsx`

Loads `delivery_truck_2.glb` via drei `useGLTF`, clones the scene, applies a tunable scale + yaw offset (the Sketchfab OBJ's forward axis is unknown — you WILL tune `TRUCK_YAW_OFFSET` in the browser). Each frame it reads `progressRef.current`, samples the road for position + tangent, points the truck along the tangent, and positions the chase camera behind/above with a gentle pull-back on the last beat.

- [ ] **Step 1: Implement the truck + chase cam**

Create `components/shipping-journey/Truck.tsx`:
```tsx
import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Group, Vector3, MathUtils } from 'three'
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
    camPos.copy(position)
      .addScaledVector(tangent, -CAM_BACK * pullback)
      .add(new Vector3(0, CAM_UP * pullback, 0))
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
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/shipping-journey/Truck.tsx
git commit -m "feat(journey): truck GLB + path-follow + chase camera"
```

> The truck's visual correctness (scale, facing direction, sitting on the road) is tuned in Task 9. Expect to adjust `TRUCK_SCALE` and `TRUCK_YAW_OFFSET` first — if the truck drives backwards, add/subtract `Math.PI`; if sideways, try `± Math.PI/2`.

---

## Task 8: The Canvas scene

**Files:**
- Create: `components/shipping-journey/JourneyScene.tsx`

Composes the `<Canvas>`: capped DPR for perf, in-memory `<Environment>` (Lightformer children — no external HDR), one directional + ambient light, the `<Truck>` and `<SceneProps>`, wrapped in `<Suspense>` so the GLB lazy-loads without blocking. Camera is `makeDefault` so `Truck` can drive it.

- [ ] **Step 1: Implement the scene**

Create `components/shipping-journey/JourneyScene.tsx`:
```tsx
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
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/shipping-journey/JourneyScene.tsx
git commit -m "feat(journey): R3F canvas, environment lighting, scene composition"
```

---

## Task 9: Entry component + browser tuning

**Files:**
- Create: `components/shipping-journey/ShippingJourney.tsx`

The entry: `'use client'`, gates on `canUse3D()` (after mount, to avoid SSR/hydration mismatch — same pattern as `Hero.tsx`). When 3D is on, it renders the pinned container (tall enough for the pin to have scroll runway) holding the lazily-imported `<JourneyScene>` (sticky, full-viewport) + `<JourneyPanels>`. When off, it renders the existing section components as the fallback.

- [ ] **Step 1: Implement the entry component**

Create `components/shipping-journey/ShippingJourney.tsx`:
```tsx
'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { canUse3D } from '@/lib/canUse3D'
import { Services } from '@/components/sections/Services'
import { WhyUs } from '@/components/sections/WhyUs'
import { HowItWorks } from '@/components/sections/HowItWorks'
import { JourneyPanels } from './JourneyPanels'
import { useJourneyScroll } from './useJourneyScroll'

// Heavy R3F subtree: client-only, lazily loaded so the GLB + three are not in
// the initial bundle and there is never a second WebGL context during SSR.
const JourneyScene = dynamic(() => import('./JourneyScene'), { ssr: false })

export function ShippingJourney() {
  const [use3D, setUse3D] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
    setUse3D(canUse3D())
  }, [])

  const { containerRef, progressRef } = useJourneyScroll()

  // Before mount (SSR/hydration) and on the no-3D path, render the real sections.
  if (!mounted || !use3D) {
    return (
      <>
        <Services />
        <WhyUs />
        <HowItWorks />
      </>
    )
  }

  return (
    <section ref={containerRef} className="relative h-screen overflow-hidden bg-[#0a1d34]">
      <JourneyScene progressRef={progressRef} />
      <JourneyPanels />
    </section>
  )
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Browser tuning pass (the important one)**

Temporarily add `<ShippingJourney />` to `app/page.tsx` after `<Hero />` (you'll move it in Task 10) and run `npm run dev`. At http://localhost:3000:
- Confirm the canvas mounts and the truck GLB loads (no console errors).
- **Tune `TRUCK_SCALE`** in `Truck.tsx` until the truck reads correctly against the warehouse (~6–8 units long).
- **Tune `TRUCK_YAW_OFFSET`**: scroll slowly — if the truck drives backwards, add `Math.PI`; if sideways, try `Math.PI / 2` or `-Math.PI / 2`.
- Confirm the truck sits on the ground (if floating/sunk, nudge the `<primitive>` with a `position-y` offset).
- Scroll through all four beats: each panel should cross-fade in, the camera should follow and pull back at the end.
- Watch the FPS (Chrome devtools) — should hold ~60. If not, drop `dpr` max to `1.25` and remove `shadows`.

- [ ] **Step 4: Commit**

```bash
git add components/shipping-journey/ShippingJourney.tsx components/shipping-journey/Truck.tsx
git commit -m "feat(journey): entry component, 3D gate, fallback, browser-tuned truck"
```

---

## Task 10: Wire into the page (replace the contiguous trio)

**Files:**
- Modify: `app/page.tsx`
- Test: `components/shipping-journey/__tests__/ShippingJourney.test.tsx`

- [ ] **Step 1: Write the failing fallback test**

Create `components/shipping-journey/__tests__/ShippingJourney.test.tsx`:
```tsx
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ShippingJourney } from '@/components/shipping-journey/ShippingJourney'

// Mock the heavy 3D subtree exactly like the repo mocks Globe.
vi.mock('@/components/shipping-journey/JourneyScene', () => ({ default: () => null }))
// Force the no-3D path so the fallback sections render.
vi.mock('@/lib/canUse3D', () => ({ canUse3D: () => false }))

describe('ShippingJourney (fallback path)', () => {
  beforeEach(() => vi.clearAllMocks())
  it('renders the existing Services/WhyUs/HowItWorks sections when 3D is unavailable', async () => {
    render(<ShippingJourney />)
    // Headings come from the real section components (config-driven copy).
    expect(await screen.findByText(/what we move/i)).toBeInTheDocument()
    expect(screen.getByText(/why shippers choose/i)).toBeInTheDocument()
    expect(screen.getByText(/is simple/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/shipping-journey/__tests__/ShippingJourney.test.tsx`
Expected: FAIL — the `useGSAP`/`ScrollTrigger` import may also need stubbing. If GSAP throws in jsdom, add to the test file top:
```tsx
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }))
vi.mock('@gsap/react', () => ({ useGSAP: () => {} }))
```
Re-run; expected: FAIL only because component not yet wired / assertions (not import errors).

- [ ] **Step 3: Replace the trio in `app/page.tsx`**

In `app/page.tsx`, remove the three imports for `Services`, `WhyUs`, `HowItWorks` and their usages, add `ShippingJourney`. Final file:
```tsx
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppFab } from '@/components/layout/WhatsAppFab'
import { Hero } from '@/components/sections/Hero'
import { TrustStrip } from '@/components/sections/TrustStrip'
import { ShippingJourney } from '@/components/shipping-journey/ShippingJourney'
import { Coverage } from '@/components/sections/Coverage'
import { Stats } from '@/components/sections/Stats'
import { FinalCta } from '@/components/sections/FinalCta'
import { QuoteForm } from '@/components/sections/QuoteForm'

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustStrip />
        <ShippingJourney />
        <Coverage />
        <Stats />
        <FinalCta />
        <QuoteForm />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
```

- [ ] **Step 4: Run the fallback test to verify it passes**

Run: `npx vitest run components/shipping-journey/__tests__/ShippingJourney.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx components/shipping-journey/__tests__/ShippingJourney.test.tsx
git commit -m "feat(journey): replace Services/WhyUs/HowItWorks trio with ShippingJourney"
```

> Note on nav: `Navbar` links `#services` and `#how` resolve to ids rendered by the fallback sections. On the 3D path those ids are absent (the journey is one section) — clicking them scrolls to the top of the page. For the demo this is acceptable; if the client clicks nav during the demo, mention it or temporarily point those links at `#coverage`/`#quote`. Out of scope to rebuild nav as scroll-offset jumps.

---

## Task 11: Full verification

**Files:** none (verification only)

- [ ] **Step 1: Type-check the whole project**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 2: Run the full test suite**

Run: `npm test`
Expected: PASS, including existing a11y tests. If a test that renders the whole page now mounts `ShippingJourney` and GSAP/R3F throws in jsdom, add the same mocks used in Task 10 to that test's setup, or mock `@/components/shipping-journey/ShippingJourney` to render its fallback. Do NOT weaken existing assertions.

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: PASS. Confirm the R3F/three code is in a separate lazy chunk (the dynamic import) and not in the main page bundle.

- [ ] **Step 4: Manual demo checklist (desktop, the device you'll present on)**

Run `npm run dev`, then at http://localhost:3000 confirm:
- [ ] Hero globe still works (no regression, no double-WebGL crash when scrolling from hero into the journey).
- [ ] Journey: four panels cross-fade across the pinned scroll; truck drives forward along the road; chase cam follows and pulls back on beat 4; CTA button is clickable.
- [ ] No console errors; FPS stays ~60 through the whole scroll.
- [ ] Resize narrow (<768px) or enable "Reduce motion" (OS) and reload → the real Services/WhyUs/HowItWorks sections render instead, with no blank gap.
- [ ] Scroll past the journey → Coverage, Stats, FinalCta, QuoteForm all still present and correct.

- [ ] **Step 5: Commit any test-mock adjustments**

```bash
git add -A
git commit -m "test(journey): stabilize suite with 3D mocks; verify build"
```

---

## Self-Review Notes (already applied)

- **Spec coverage:** stack install (T1), pinned 4-step section (T6/T9), fixed/pinned Canvas (T8/T9), four overlay panels (T4), GLB load + lazy (T7/T8), curved path via CatmullRomCurve3 (T3), truck along curve + face tangent (T7), wheel rotation — **deliberately dropped** (single-mesh model; documented in Context), scene objects warehouse/port/marker (T5), scrub+pin+progress ref→useFrame (T6/T7), threshold panels (T2/T6), app-router/SSR safety via `ssr:false` dynamic import + post-mount gate (T9), reduced-motion + responsive fallback (T9 fallback to real sections), mobile "reduce quality" — **superseded** by fallback-to-sections per the demo decision (documented), no heavy physics/postprocessing (none used), lazy GLB (T7 `useGLTF` + Suspense + dynamic scene chunk).
- **Type consistency:** `progressRef: RefObject<number>` threads identically through `useJourneyScroll` → `ShippingJourney` → `JourneyScene` → `Truck`. `sampleRoad` returns `{ position: Vector3; tangent: Vector3 }` consumed in `Truck`. `panelForProgress`/`PANEL_COUNT` exported from `journeyPanels.ts`.
- **Known accepted limitations (demo-scoped):** nav anchors `#services`/`#how` inactive on the 3D path; truck wheels don't spin; `TRUCK_SCALE`/`TRUCK_YAW_OFFSET` require a one-time browser tuning pass (T9 Step 3).
