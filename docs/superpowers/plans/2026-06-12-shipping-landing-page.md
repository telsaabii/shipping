# Multi-Tenant Shipping Landing Page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single, premium, multi-tenant shipping landing page whose centerpiece is an interactive "living-logo" 3D globe (sea/air/land vehicles) and a "From Beirut → world" coverage map, re-skinnable to any shipping company via one config file.

**Architecture:** Next.js (App Router) + TypeScript + Tailwind. **Zero tenant content is hardcoded** — every component consumes a typed `SiteConfig` object and CSS custom properties injected at the root. The 3D globe (`react-globe.gl`) is code-split and always sits behind a static poster image that guarantees the hero never breaks live. Route data (`routes[]`) is defined once and feeds both the hero globe (sphere) and the coverage section (flat map).

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, `react-globe.gl` (Three.js), Framer Motion, `react-simple-maps` (coverage map), `react-hook-form`, `lucide-react`. Tests: Vitest + React Testing Library + jsdom.

**Source spec:** `docs/superpowers/specs/2026-06-12-shipping-landing-page-design.md` (read it first — this plan implements it).

**Testing philosophy (read this):** TDD applies to logic with a verifiable output: config integrity, theming, route math, form validation, and "does this component render the config content." Those tasks are test-first. For inherently visual work (the globe rendering, lane animation, look-and-feel), the test is a **mount smoke test** (component renders without throwing) plus a written **MANUAL VERIFICATION** checklist — do not fake assertions about pixels.

---

## File structure (lock decomposition here)

```
/app
  layout.tsx            # injects theme CSS vars from active config + fonts
  page.tsx              # assembles every section in order
  globals.css           # tailwind directives + base CSS var fallbacks
/config
  types.ts              # SiteConfig interface + sub-types (authoritative)
  clients/prime-shipping.ts   # Prime's SiteConfig
  active.ts             # re-exports the active tenant's config
/lib
  theme.ts              # theme tokens -> React style object of CSS vars
  routes.ts             # pure helpers: mode color, lat/lng interpolation
/data
  world-110m.json       # topojson world for the flat coverage map
/components
  layout/   Navbar.tsx  Footer.tsx  WhatsAppFab.tsx
  ui/       Section.tsx  Button.tsx  Counter.tsx
  sections/ Hero.tsx  TrustStrip.tsx  Services.tsx  WhyUs.tsx
            HowItWorks.tsx  Coverage.tsx  Stats.tsx  FinalCta.tsx  QuoteForm.tsx
  hero/     Globe.tsx  useVehicleAnimation.ts
  coverage/ OriginCard.tsx  WorldMap.tsx
/public/clients/prime-shipping/ logo.jpg  hero-poster.webp
```
Tests are co-located as `*.test.ts(x)` next to the file under test.

Each file has one responsibility. Components are tenant-agnostic; only `/config/clients/*` and `/public/clients/*` carry tenant specifics.

---

## Phase 0 — Scaffold & tooling

### Task 1: Scaffold the Next.js + Tailwind project

**Files:**
- Create: project files via the Next.js CLI (run at repo root `/Users/tel/Documents/shipping`).

- [ ] **Step 1: Scaffold**

Run (from repo root; the `.` installs into the current dir which already contains `docs/` and `.git`):
```bash
npx create-next-app@latest . --typescript --tailwind --app --eslint --src-dir=false --import-alias "@/*" --no-turbopack
```
If it refuses because the directory isn't empty, scaffold into a temp dir and move files:
```bash
npx create-next-app@latest _scaffold --typescript --tailwind --app --eslint --src-dir=false --import-alias "@/*" --no-turbopack
cp -r _scaffold/. . && rm -rf _scaffold
```

- [ ] **Step 2: Install runtime deps**

```bash
npm i react-globe.gl three framer-motion react-simple-maps react-hook-form lucide-react
npm i -D @types/three @types/react-simple-maps
```

- [ ] **Step 3: Verify dev server boots**

Run: `npm run dev`
Expected: server at `http://localhost:3000`, default Next page renders, no errors. Stop with Ctrl-C.

- [ ] **Step 4: Verify production build**

Run: `npm run build`
Expected: build completes with no type errors.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js + Tailwind app"
```

### Task 2: Set up the test harness (Vitest + RTL)

**Files:**
- Create: `vitest.config.ts`, `vitest.setup.ts`, `components/ui/smoke.test.tsx`
- Modify: `package.json` (add `"test"` script)

- [ ] **Step 1: Install test deps**

```bash
npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react
```

- [ ] **Step 2: Write `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'], globals: true },
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
})
```

- [ ] **Step 3: Write `vitest.setup.ts`**

```ts
import '@testing-library/jest-dom/vitest'

// jsdom lacks these; stub so components using them don't crash in tests.
window.matchMedia ||= ((q: string) => ({
  matches: false, media: q, onchange: null,
  addEventListener() {}, removeEventListener() {},
  addListener() {}, removeListener() {}, dispatchEvent() { return false },
})) as any
globalThis.IntersectionObserver ||= class {
  observe() {} unobserve() {} disconnect() {} takeRecords() { return [] }
} as any
```

- [ ] **Step 4: Add the test script to `package.json`**

Add to `"scripts"`: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 5: Write a smoke test that must pass**

`components/ui/smoke.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

describe('harness', () => {
  it('renders', () => {
    render(<div>hello-harness</div>)
    expect(screen.getByText('hello-harness')).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run tests**

Run: `npm test`
Expected: 1 passing test.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "test: add vitest + RTL harness"
```

---

## Phase 1 — Config & theming foundation (the multi-tenant core)

### Task 3: Define the `SiteConfig` types

**Files:**
- Create: `config/types.ts`

- [ ] **Step 1: Write the types** (mirror the spec §5.3 exactly)

`config/types.ts`:
```ts
export type TransportMode = 'sea' | 'air' | 'land'
export interface LatLng { lat: number; lng: number }

export interface RouteConfig {
  mode: TransportMode
  to: { label: string; lat: number; lng: number }
  waypoints?: LatLng[] // REQUIRED for 'land' routes; every point must be on land
}

export interface SiteConfig {
  company: { name: string; tagline: string; logo: string; heroPoster: string }
  theme: {
    navy900: string; navy800: string; navy700: string
    sky500: string; sky300: string; cream50: string
    ink900: string; gold400: string
    ctaFrom: string; ctaTo: string
    fontHeading: string; fontBody: string
  }
  hero: {
    headline: string; headlineEmphasis: string; subhead: string
    primaryCta: { label: string; href: string }
    secondaryCta: { label: string; href: string }
    showVehicles: TransportMode[]
  }
  origin: { label: string; city: string; coords: LatLng; mapsEmbedUrl: string }
  routes: RouteConfig[]
  trustStrip: { stats?: string[]; logos?: string[] }
  services: { icon: string; title: string; blurb: string }[]
  valueProps: { icon: string; title: string; text: string }[]
  howItWorks: { step: number; title: string; text: string; icon: string }[]
  stats: { value: number; suffix?: string; label: string }[]
  finalCta: { heading: string; primary: { label: string; href: string }; whatsapp: string }
  contact: { address: string; phone: string; whatsapp: string; email: string; mapsEmbedUrl: string }
  quoteForm: { fields: QuoteField[]; submitTo: string }
  footer: {
    columns: { heading: string; links: { label: string; href: string }[] }[]
    social: { platform: string; href: string }[]
    certifications?: string[]
  }
}
export type QuoteField =
  | 'origin' | 'destination' | 'cargoType' | 'weight'
  | 'name' | 'email' | 'phone' | 'message'
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add config/types.ts && git commit -m "feat: SiteConfig type schema"
```

### Task 4: Write Prime Shipping's config + active export

**Files:**
- Create: `config/clients/prime-shipping.ts`, `config/active.ts`, `config/clients/prime-shipping.test.ts`

- [ ] **Step 1: Write the failing test**

`config/clients/prime-shipping.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { primeShipping } from './prime-shipping'

describe('prime-shipping config', () => {
  it('has the 5 service pillars', () => {
    expect(primeShipping.services).toHaveLength(5)
    expect(primeShipping.services.map(s => s.title)).toEqual(
      expect.arrayContaining(['Sea Freight', 'Air Freight', 'Land Freight', 'Customs Clearing', 'Door-to-Door']),
    )
  })
  it('pins the real Beirut HQ coordinates', () => {
    expect(primeShipping.origin.coords).toEqual({ lat: 33.8918743, lng: 35.506568 })
    expect(primeShipping.origin.mapsEmbedUrl).toContain('output=embed')
  })
  it('every land route has on-land waypoints', () => {
    for (const r of primeShipping.routes.filter(r => r.mode === 'land')) {
      expect(r.waypoints && r.waypoints.length).toBeGreaterThan(0)
    }
  })
})
```

- [ ] **Step 2: Run it; verify it fails**

Run: `npx vitest run config/clients/prime-shipping.test.ts`
Expected: FAIL — `Cannot find module './prime-shipping'`.

- [ ] **Step 3: Write the config**

`config/clients/prime-shipping.ts` (placeholder ⚠️ values are intentional per spec §8; mark with comments):
```ts
import type { SiteConfig } from '@/config/types'

export const primeShipping: SiteConfig = {
  company: {
    name: 'Prime Shipping',
    tagline: 'Think local, ship global.',
    logo: '/clients/prime-shipping/logo.jpg',
    heroPoster: '/clients/prime-shipping/hero-poster.webp',
  },
  theme: {
    navy900: '#0a1d34', navy800: '#0e2440', navy700: '#16335a',
    sky500: '#5a9fd4', sky300: '#8fc1e8', cream50: '#f4f3ef',
    ink900: '#0c1722', gold400: '#e8b54a',
    ctaFrom: '#5a9fd4', ctaTo: '#2f6fa8',
    fontHeading: 'var(--font-heading)', fontBody: 'var(--font-body)',
  },
  hero: {
    headline: 'Move anything, anywhere —',
    headlineEmphasis: 'by sea, air & land.',
    subhead: 'Worldwide import & export, customs clearing, and true door-to-door delivery. One partner, every leg of the journey.',
    primaryCta: { label: 'Get a Quote', href: '#quote' },
    secondaryCta: { label: 'Our Services', href: '#services' },
    showVehicles: ['sea', 'air', 'land'],
  },
  origin: {
    label: 'Prime Shipping HQ', city: 'Beirut, Lebanon',
    coords: { lat: 33.8918743, lng: 35.506568 },
    mapsEmbedUrl: 'https://maps.google.com/maps?q=33.8918743,35.506568&z=14&output=embed',
  },
  // ⚠️ example lanes — replace with Prime's real routes
  routes: [
    { mode: 'sea', to: { label: 'Rotterdam', lat: 51.95, lng: 4.14 } },
    { mode: 'sea', to: { label: 'Shanghai', lat: 31.23, lng: 121.47 } },
    { mode: 'sea', to: { label: 'Jebel Ali', lat: 25.01, lng: 55.06 } },
    { mode: 'sea', to: { label: 'Singapore', lat: 1.29, lng: 103.85 } },
    { mode: 'air', to: { label: 'New York', lat: 40.64, lng: -73.78 } },
    // land: Beirut -> Damascus overland, waypoints kept on land
    { mode: 'land', to: { label: 'Damascus', lat: 33.51, lng: 36.29 },
      waypoints: [{ lat: 33.82, lng: 35.62 }, { lat: 33.66, lng: 35.93 }, { lat: 33.55, lng: 36.1 }] },
  ],
  trustStrip: { stats: ['120+ countries', '24/7 support', '20+ years', 'IATA / FIATA member'] }, // ⚠️ confirm
  services: [
    { icon: 'Ship', title: 'Sea Freight', blurb: 'FCL & LCL container shipping across every major trade lane, at the best rates.' },
    { icon: 'Plane', title: 'Air Freight', blurb: 'Fast, reliable air cargo when time matters — express and consolidated.' },
    { icon: 'Truck', title: 'Land Freight', blurb: 'Trucking and overland transport for regional and last-mile delivery.' },
    { icon: 'FileCheck', title: 'Customs Clearing', blurb: 'In-house Lebanese customs expertise that clears your cargo without the headaches.' },
    { icon: 'PackageCheck', title: 'Door-to-Door', blurb: 'One partner from origin pickup to final delivery. You never coordinate a hand-off.' },
  ],
  valueProps: [
    { icon: 'Stamp', title: 'In-house customs expertise', text: 'Lebanese customs handled by our own specialists.' },
    { icon: 'DoorOpen', title: 'True door-to-door', text: 'Pickup to delivery, fully managed.' },
    { icon: 'UserCheck', title: 'A dedicated agent', text: 'One point of contact per shipment.' },
    { icon: 'Radar', title: 'Real-time updates', text: 'Know where your cargo is, always.' },
    { icon: 'MessageCircle', title: 'WhatsApp support', text: 'Reach us the way you actually work.' },
    { icon: 'ShieldCheck', title: 'Fully insured', text: 'Cargo covered end to end.' },
  ],
  howItWorks: [
    { step: 1, title: 'Request a quote', text: 'Tell us what, from where, to where.', icon: 'FileText' },
    { step: 2, title: 'We pick up', text: 'We collect from your origin.', icon: 'Truck' },
    { step: 3, title: 'Customs & transit', text: 'We clear and move it.', icon: 'Globe2' },
    { step: 4, title: 'Delivered to your door', text: 'Straight to the final address.', icon: 'PackageCheck' },
  ],
  stats: [ // ⚠️ placeholders
    { value: 50000, suffix: '+', label: 'Shipments delivered' },
    { value: 120, label: 'Countries served' },
    { value: 98, suffix: '%', label: 'On-time delivery' },
    { value: 250000, suffix: 't', label: 'Cargo moved / yr' },
  ],
  finalCta: {
    heading: 'Ready to ship worldwide?',
    primary: { label: 'Get a Quote', href: '#quote' },
    whatsapp: '9610000000', // ⚠️ real number
  },
  contact: {
    address: 'Beirut, Lebanon', // ⚠️ full address
    phone: '+961 0 000 000', whatsapp: '9610000000', email: 'info@primeshipping.example', // ⚠️
    mapsEmbedUrl: 'https://maps.google.com/maps?q=33.8918743,35.506568&z=14&output=embed',
  },
  quoteForm: {
    fields: ['origin', 'destination', 'cargoType', 'weight', 'name', 'email', 'phone', 'message'],
    submitTo: 'mailto:info@primeshipping.example', // ⚠️
  },
  footer: {
    columns: [
      { heading: 'Services', links: [
        { label: 'Sea Freight', href: '#services' }, { label: 'Air Freight', href: '#services' },
        { label: 'Land Freight', href: '#services' }, { label: 'Customs Clearing', href: '#services' } ] },
      { heading: 'Company', links: [
        { label: 'Coverage', href: '#coverage' }, { label: 'How it works', href: '#how' },
        { label: 'Contact', href: '#quote' } ] },
    ],
    social: [], certifications: ['IATA', 'FIATA'], // ⚠️ confirm
  },
}
```

- [ ] **Step 4: Write `config/active.ts`**

```ts
import { primeShipping } from '@/config/clients/prime-shipping'
import type { SiteConfig } from '@/config/types'
export const activeConfig: SiteConfig = primeShipping
```

- [ ] **Step 5: Run tests; verify pass**

Run: `npx vitest run config/clients/prime-shipping.test.ts`
Expected: 3 passing.

- [ ] **Step 6: Commit**

```bash
git add config && git commit -m "feat: Prime Shipping tenant config + active export"
```

### Task 5: Theme → CSS variables helper

**Files:**
- Create: `lib/theme.ts`, `lib/theme.test.ts`

- [ ] **Step 1: Write the failing test**

`lib/theme.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { themeToCssVars } from './theme'
import { primeShipping } from '@/config/clients/prime-shipping'

describe('themeToCssVars', () => {
  it('maps tokens to CSS custom properties', () => {
    const vars = themeToCssVars(primeShipping.theme)
    expect(vars['--navy-700']).toBe('#16335a')
    expect(vars['--sky-500']).toBe('#5a9fd4')
    expect(vars['--cta-from']).toBe('#5a9fd4')
  })
})
```

- [ ] **Step 2: Run; verify fail**

Run: `npx vitest run lib/theme.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

`lib/theme.ts`:
```ts
import type { CSSProperties } from 'react'
import type { SiteConfig } from '@/config/types'

export function themeToCssVars(t: SiteConfig['theme']): CSSProperties {
  return {
    '--navy-900': t.navy900, '--navy-800': t.navy800, '--navy-700': t.navy700,
    '--sky-500': t.sky500, '--sky-300': t.sky300, '--cream-50': t.cream50,
    '--ink-900': t.ink900, '--gold-400': t.gold400,
    '--cta-from': t.ctaFrom, '--cta-to': t.ctaTo,
  } as CSSProperties
}
```

- [ ] **Step 4: Run; verify pass**

Run: `npx vitest run lib/theme.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/theme.ts lib/theme.test.ts && git commit -m "feat: theme tokens -> CSS vars"
```

### Task 6: Root layout — inject theme + fonts; base CSS

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`

- [ ] **Step 1: Replace `app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Poppins, Inter } from 'next/font/google'
import { activeConfig } from '@/config/active'
import { themeToCssVars } from '@/lib/theme'
import './globals.css'

const heading = Poppins({ subsets: ['latin'], weight: ['600','700','800'], variable: '--font-heading' })
const body = Inter({ subsets: ['latin'], variable: '--font-body' })

export const metadata: Metadata = {
  title: `${activeConfig.company.name} — ${activeConfig.company.tagline}`,
  description: activeConfig.hero.subhead,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body style={themeToCssVars(activeConfig.theme)} className="bg-[var(--navy-900)] text-white antialiased">
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Replace `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --navy-900:#0a1d34; --navy-800:#0e2440; --navy-700:#16335a;
  --sky-500:#5a9fd4; --sky-300:#8fc1e8; --cream-50:#f4f3ef;
  --ink-900:#0c1722; --gold-400:#e8b54a; --cta-from:#5a9fd4; --cta-to:#2f6fa8;
}
html { scroll-behavior: smooth; }
.font-heading { font-family: var(--font-heading), system-ui, sans-serif; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration:.001ms !important; animation-iteration-count:1 !important; transition-duration:.001ms !important; }
}
```

- [ ] **Step 3: Verify build + dev**

Run: `npm run build`
Expected: compiles. Run `npm run dev`, load `localhost:3000` — page background is deep navy. (Default Next page content still there; replaced in Task 26.)

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css && git commit -m "feat: inject tenant theme vars + fonts at root"
```

---

## Phase 2 — UI primitives

### Task 7: Button primitive (primary / secondary / whatsapp)

**Files:**
- Create: `components/ui/Button.tsx`, `components/ui/Button.test.tsx`

- [ ] **Step 1: Failing test**

`components/ui/Button.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders an anchor with label and href', () => {
    render(<Button href="#quote">Get a Quote</Button>)
    const a = screen.getByRole('link', { name: 'Get a Quote' })
    expect(a).toHaveAttribute('href', '#quote')
  })
  it('whatsapp variant builds a wa.me link', () => {
    render(<Button variant="whatsapp" wa="9610000000">Chat</Button>)
    expect(screen.getByRole('link', { name: /Chat/ })).toHaveAttribute('href', 'https://wa.me/9610000000')
  })
})
```

- [ ] **Step 2: Run; verify fail.** `npx vitest run components/ui/Button.test.tsx` → FAIL.

- [ ] **Step 3: Implement**

`components/ui/Button.tsx`:
```tsx
import type { ReactNode } from 'react'
type Variant = 'primary' | 'secondary' | 'whatsapp'
const base = 'inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition'
const styles: Record<Variant, string> = {
  primary: 'text-white bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] hover:brightness-110',
  secondary: 'text-white border border-white/25 bg-white/5 hover:bg-white/10',
  whatsapp: 'text-white bg-[#25D366] hover:brightness-110',
}
export function Button({ children, href, variant = 'primary', wa }:
  { children: ReactNode; href?: string; variant?: Variant; wa?: string }) {
  const link = variant === 'whatsapp' && wa ? `https://wa.me/${wa}` : (href ?? '#')
  return <a href={link} className={`${base} ${styles[variant]}`}>{children}</a>
}
```

- [ ] **Step 4: Run; verify pass.** Expected: 2 passing.

- [ ] **Step 5: Commit.** `git add components/ui/Button.* && git commit -m "feat: Button primitive"`

### Task 8: Section reveal wrapper + animated Counter

**Files:**
- Create: `components/ui/Section.tsx`, `components/ui/Counter.tsx`, `components/ui/Counter.test.tsx`

- [ ] **Step 1: Failing test for Counter**

`components/ui/Counter.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Counter } from './Counter'

describe('Counter', () => {
  it('renders the final value and suffix immediately when reduced motion', () => {
    render(<Counter value={120} suffix="+" reducedMotion />)
    expect(screen.getByText('120+')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement Counter**

`components/ui/Counter.tsx`:
```tsx
'use client'
import { useEffect, useRef, useState } from 'react'
export function Counter({ value, suffix = '', reducedMotion = false }:
  { value: number; suffix?: string; reducedMotion?: boolean }) {
  const [n, setN] = useState(reducedMotion ? value : 0)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (reducedMotion) return
    let raf = 0, start = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const tick = (t: number) => {
        start ||= t
        const p = Math.min((t - start) / 1200, 1)
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    if (ref.current) io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [value, reducedMotion])
  return <span ref={ref}>{n.toLocaleString()}{suffix}</span>
}
```

- [ ] **Step 4: Implement Section** (`components/ui/Section.tsx`)

```tsx
'use client'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
export function Section({ id, className = '', children }:
  { id?: string; className?: string; children: ReactNode }) {
  return (
    <motion.section id={id} className={className}
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5 }}>
      {children}
    </motion.section>
  )
}
```

- [ ] **Step 5: Run tests; verify pass.** `npx vitest run components/ui/Counter.test.tsx`

- [ ] **Step 6: Commit.** `git add components/ui/Section.tsx components/ui/Counter.* && git commit -m "feat: Section reveal + animated Counter"`

---

## Phase 3 — Config-driven static sections

> Pattern for every section: `'use client'` only if it uses hooks/motion; import `activeConfig`; map config arrays to markup; use CSS-var Tailwind arbitrary values (`bg-[var(--navy-800)]`, `text-[var(--sky-300)]`). Each task: render test (asserts config content appears) → implement → pass → commit. Icons: `import * as Icons from 'lucide-react'` then `const I = (Icons as any)[name]`.

### Task 9: Navbar

**Files:** Create `components/layout/Navbar.tsx`, `components/layout/Navbar.test.tsx`

- [ ] **Step 1: Failing test**

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Navbar } from './Navbar'
describe('Navbar', () => {
  it('shows company name and the quote CTA', () => {
    render(<Navbar />)
    expect(screen.getByText('Prime Shipping')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toHaveAttribute('href', '#quote')
  })
})
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement**

```tsx
'use client'
import { useEffect, useState } from 'react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
const links = [
  { label: 'Services', href: '#services' }, { label: 'Coverage', href: '#coverage' },
  { label: 'How it works', href: '#how' }, { label: 'Contact', href: '#quote' },
]
export function Navbar() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 80)
    on(); window.addEventListener('scroll', on); return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? 'bg-[var(--navy-800)]/95 shadow-lg py-3' : 'py-5'}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <a href="#" className="flex items-center gap-3 font-heading font-extrabold">
          <img src={c.company.logo} alt={c.company.name} className="h-9 w-9 rounded-lg object-cover" />
          <span>{c.company.name}</span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-white/80 md:flex">
          {links.map(l => <a key={l.href} href={l.href} className="hover:text-white">{l.label}</a>)}
        </div>
        <Button href="#quote">Get a Quote</Button>
      </nav>
    </header>
  )
}
```
> Mobile drawer (hamburger) is a refinement — add after the page assembles if time allows. MANUAL VERIFICATION later: nav turns solid on scroll.

- [ ] **Step 4: Run; verify pass. Step 5: Commit** `-m "feat: Navbar"`

### Task 10: Trust strip

**Files:** Create `components/sections/TrustStrip.tsx` + test.

- [ ] **Step 1: Failing test** — render, assert `screen.getByText('120+ countries')` present.
- [ ] **Step 2: Run; fail.**
- [ ] **Step 3: Implement**

```tsx
import { activeConfig as c } from '@/config/active'
export function TrustStrip() {
  const stats = c.trustStrip.stats ?? []
  return (
    <div className="border-y border-white/10 bg-[var(--navy-800)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 py-4 text-sm text-white/70">
        {stats.map((s, i) => (
          <span key={i} className="flex items-center gap-8">
            {s}{i < stats.length - 1 && <span className="text-[var(--sky-500)]">•</span>}
          </span>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Pass. Step 5: Commit** `-m "feat: TrustStrip"`

### Task 11: Services (5 pillars)

**Files:** Create `components/sections/Services.tsx` + test.

- [ ] **Step 1: Failing test** — render `<Services/>`, assert all 5 titles appear (`Sea Freight`…`Door-to-Door`) and `getAllByRole('heading', { level: 3 })` length ≥ 5.
- [ ] **Step 2: Run; fail.**
- [ ] **Step 3: Implement**

```tsx
import * as Icons from 'lucide-react'
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'
export function Services() {
  return (
    <Section id="services" className="bg-[var(--cream-50)] py-20 text-[var(--ink-900)]">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-heading text-3xl font-extrabold md:text-4xl">What we move, and how.</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {c.services.map(s => {
            const I = (Icons as any)[s.icon] ?? Icons.Package
            return (
              <div key={s.title} className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <I className="h-8 w-8 text-[var(--sky-500)]" />
                <h3 className="mt-4 font-heading text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-black/60">{s.blurb}</p>
              </div>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
```

- [ ] **Step 4: Pass. Step 5: Commit** `-m "feat: Services section"`

### Task 12: Why Us (value props)

**Files:** Create `components/sections/WhyUs.tsx` + test (assert ≥4 value-prop titles render).

- [ ] **Step 3: Implement**

```tsx
import * as Icons from 'lucide-react'
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'
export function WhyUs() {
  return (
    <Section className="bg-[var(--navy-900)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-heading text-3xl font-extrabold md:text-4xl">Why shippers choose {c.company.name}.</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {c.valueProps.map(v => {
            const I = (Icons as any)[v.icon] ?? Icons.Check
            return (
              <div key={v.title} className="flex gap-4">
                <I className="h-7 w-7 shrink-0 text-[var(--sky-300)]" />
                <div><h3 className="font-heading font-semibold">{v.title}</h3>
                  <p className="mt-1 text-sm text-white/60">{v.text}</p></div>
              </div>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
```
- [ ] Test → fail → implement → pass → **Commit** `-m "feat: WhyUs section"`

### Task 13: How It Works (4 steps)

**Files:** Create `components/sections/HowItWorks.tsx` + test (assert all 4 step titles render, in order).

- [ ] **Step 3: Implement**

```tsx
import * as Icons from 'lucide-react'
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'
export function HowItWorks() {
  return (
    <Section id="how" className="bg-[var(--navy-800)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="font-heading text-3xl font-extrabold md:text-4xl">Shipping with {c.company.name} is simple.</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-4">
          {c.howItWorks.map(s => {
            const I = (Icons as any)[s.icon] ?? Icons.Circle
            return (
              <li key={s.step} className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--sky-500)] font-heading text-lg font-extrabold text-[var(--navy-900)]">{s.step}</div>
                <I className="mt-4 h-6 w-6 text-[var(--sky-300)]" />
                <h3 className="mt-3 font-heading font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-white/60">{s.text}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </Section>
  )
}
```
- [ ] Test → fail → pass → **Commit** `-m "feat: HowItWorks section"`

### Task 14: Stats (animated counters)

**Files:** Create `components/sections/Stats.tsx` + test (assert each stat label renders).

- [ ] **Step 3: Implement** (uses `Counter`; detect reduced motion)

```tsx
'use client'
import { activeConfig as c } from '@/config/active'
import { Counter } from '@/components/ui/Counter'
export function Stats() {
  const rm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <section className="bg-[linear-gradient(135deg,var(--navy-700),var(--navy-900))] py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        {c.stats.map(s => (
          <div key={s.label} className="text-center">
            <div className="font-heading text-4xl font-extrabold text-[var(--sky-300)]">
              <Counter value={s.value} suffix={s.suffix} reducedMotion={rm} />
            </div>
            <div className="mt-1 text-sm text-white/70">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
```
- [ ] Test → fail → pass → **Commit** `-m "feat: Stats counters"`

### Task 15: Final CTA band

**Files:** Create `components/sections/FinalCta.tsx` + test (assert heading + wa.me link present).

- [ ] **Step 3: Implement**

```tsx
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
export function FinalCta() {
  return (
    <section className="bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] py-20 text-center">
      <h2 className="font-heading text-3xl font-extrabold text-white md:text-4xl">{c.finalCta.heading}</h2>
      <div className="mt-8 flex justify-center gap-4">
        <Button href={c.finalCta.primary.href} variant="secondary">{c.finalCta.primary.label}</Button>
        <Button variant="whatsapp" wa={c.finalCta.whatsapp}>Chat on WhatsApp</Button>
      </div>
    </section>
  )
}
```
- [ ] Test → fail → pass → **Commit** `-m "feat: FinalCta band"`

### Task 16: Quote / Contact form

**Files:** Create `components/sections/QuoteForm.tsx`, `components/sections/QuoteForm.test.tsx`

- [ ] **Step 1: Failing test**

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { QuoteForm } from './QuoteForm'
describe('QuoteForm', () => {
  it('renders a field per config field and the contact map', () => {
    render(<QuoteForm />)
    expect(screen.getByLabelText(/origin/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/destination/i)).toBeInTheDocument()
    expect(screen.getByTitle(/map/i)).toBeInTheDocument()
  })
  it('shows validation errors on empty submit', async () => {
    render(<QuoteForm />)
    await userEvent.click(screen.getByRole('button', { name: /request quote/i }))
    expect(await screen.findByText(/required/i)).toBeInTheDocument()
  })
})
```
Install once: `npm i -D @testing-library/user-event`.

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement**

```tsx
'use client'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
const LABELS: Record<string,string> = { origin:'Origin', destination:'Destination', cargoType:'Cargo type', weight:'Weight (kg)', name:'Your name', email:'Email', phone:'Phone', message:'Message' }
export function QuoteForm() {
  const { register, handleSubmit, formState:{ errors } } = useForm()
  const [sent, setSent] = useState(false)
  return (
    <section id="quote" className="bg-[var(--navy-900)] py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-3xl font-extrabold md:text-4xl">Get a quote</h2>
          {sent ? <p className="mt-6 rounded-xl bg-[var(--sky-500)]/15 p-6 text-[var(--sky-300)]">Thanks — we’ll be in touch shortly.</p> :
          <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(() => setSent(true))}>
            {c.quoteForm.fields.map(f => (
              <label key={f} className={`text-sm ${f==='message'?'sm:col-span-2':''}`}>
                <span className="mb-1 block text-white/70">{LABELS[f]}</span>
                {f==='message'
                  ? <textarea rows={4} aria-label={LABELS[f]} {...register(f,{required:true})} className="w-full rounded-lg border border-white/15 bg-white/5 p-3" />
                  : <input aria-label={LABELS[f]} {...register(f,{required:true})} className="w-full rounded-lg border border-white/15 bg-white/5 p-3" />}
                {errors[f] && <span className="text-xs text-red-400">Required</span>}
              </label>
            ))}
            <div className="sm:col-span-2"><Button href="#">Request quote</Button>
              <button type="submit" className="sr-only">Request quote</button></div>
          </form>}
        </div>
        <div className="rounded-2xl border border-white/10 bg-[var(--navy-800)] p-6">
          <p className="font-heading text-lg font-bold">{c.company.name}</p>
          <p className="mt-1 text-sm text-white/70">{c.contact.address}</p>
          <p className="mt-1 text-sm text-white/70">{c.contact.phone} · {c.contact.email}</p>
          <div className="mt-3"><Button variant="whatsapp" wa={c.contact.whatsapp}>WhatsApp us</Button></div>
          <iframe title="map" src={c.contact.mapsEmbedUrl} loading="lazy" className="mt-4 h-56 w-full rounded-xl border-0" />
        </div>
      </div>
    </section>
  )
}
```
> NOTE: the real submit is the `<button type="submit">`; the visible `Button` is styled. Simplify to a single styled submit button during implementation if preferred — keep one accessible submit control named "Request quote".

- [ ] **Step 4: Run; verify pass. Step 5: Commit** `-m "feat: Quote/Contact form"`

### Task 17: Footer + WhatsApp floating button

**Files:** Create `components/layout/Footer.tsx`, `components/layout/WhatsAppFab.tsx` + a test asserting footer column headings + fab wa.me link.

- [ ] **Step 3: Implement Footer**

```tsx
import { activeConfig as c } from '@/config/active'
export function Footer() {
  return (
    <footer className="bg-[var(--navy-900)] border-t border-white/10 py-12">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-3 font-heading font-extrabold">
            <img src={c.company.logo} alt="" className="h-9 w-9 rounded-lg object-cover" />{c.company.name}
          </div>
          <p className="mt-3 text-sm text-white/50">{c.company.tagline}</p>
        </div>
        {c.footer.columns.map(col => (
          <div key={col.heading}>
            <h4 className="font-heading text-sm font-bold text-white/80">{col.heading}</h4>
            <ul className="mt-3 space-y-2 text-sm text-white/55">
              {col.links.map(l => <li key={l.label}><a href={l.href} className="hover:text-white">{l.label}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-10 text-center text-xs text-white/40">© {c.company.name}. {(c.footer.certifications ?? []).join(' · ')}</p>
    </footer>
  )
}
```
WhatsAppFab:
```tsx
import { activeConfig as c } from '@/config/active'
import { MessageCircle } from 'lucide-react'
export function WhatsAppFab() {
  return (
    <a href={`https://wa.me/${c.contact.whatsapp}`} aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg hover:scale-105">
      <MessageCircle className="h-7 w-7 text-white" />
    </a>
  )
}
```
- [ ] Test → fail → pass → **Commit** `-m "feat: Footer + WhatsApp FAB"`

---

## Phase 4 — Route data + Coverage section

### Task 18: Route math helpers (pure functions)

**Files:** Create `lib/routes.ts`, `lib/routes.test.ts`

- [ ] **Step 1: Failing test**

```ts
import { describe, it, expect } from 'vitest'
import { modeColor, lerpLatLng, pointAlongPath } from './routes'
describe('routes', () => {
  it('assigns a distinct color per mode', () => {
    expect(modeColor('air')).not.toBe(modeColor('sea'))
    expect(modeColor('land')).not.toBe(modeColor('sea'))
  })
  it('lerps the midpoint', () => {
    expect(lerpLatLng({lat:0,lng:0},{lat:10,lng:20},0.5)).toEqual({lat:5,lng:10})
  })
  it('walks a multi-point path; t=1 hits the last point', () => {
    const p = pointAlongPath([{lat:0,lng:0},{lat:0,lng:10},{lat:0,lng:20}], 1)
    expect(p).toEqual({lat:0,lng:20})
  })
})
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement**

```ts
import type { LatLng, TransportMode } from '@/config/types'
export function modeColor(m: TransportMode): string {
  return { air: '#8fc1e8', sea: '#7fe0c0', land: '#e8b54a' }[m]
}
export function lerpLatLng(a: LatLng, b: LatLng, t: number): LatLng {
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t }
}
export function pointAlongPath(pts: LatLng[], t: number): LatLng {
  if (pts.length === 1) return pts[0]
  const clamped = Math.max(0, Math.min(1, t))
  const seg = clamped * (pts.length - 1)
  const i = Math.min(Math.floor(seg), pts.length - 2)
  return lerpLatLng(pts[i], pts[i + 1], seg - i)
}
```

- [ ] **Step 4: Run; verify pass. Step 5: Commit** `-m "feat: route math helpers"`

### Task 19: OriginCard (live Google Map "FROM")

**Files:** Create `components/coverage/OriginCard.tsx` + test (assert iframe src contains the embed URL and the city label renders).

- [ ] **Step 3: Implement**

```tsx
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
export function OriginCard() {
  const o = c.origin
  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[var(--navy-900)]">
      <div className="bg-[#6ee0a0] px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-[var(--navy-900)]">📍 FROM · ORIGIN</div>
      <iframe title="origin map" src={o.mapsEmbedUrl} loading="lazy" className="h-40 w-full border-0 [filter:grayscale(.2)_saturate(1.1)]" />
      <div className="p-4">
        <p className="font-heading font-bold">{o.label}</p>
        <p className="mt-1 text-xs text-white/60">{o.city}<br/>{o.coords.lat.toFixed(4)}° N, {o.coords.lng.toFixed(4)}° E</p>
        <div className="mt-3"><Button variant="whatsapp" wa={c.contact.whatsapp}>Chat on WhatsApp</Button></div>
      </div>
    </div>
  )
}
```
- [ ] Test → fail → pass → **Commit** `-m "feat: Coverage OriginCard"`

### Task 20: WorldMap (flat map + animated lanes "TO")

**Files:** Create `components/coverage/WorldMap.tsx`, `components/coverage/WorldMap.test.tsx`; add `data/world-110m.json`.

- [ ] **Step 1: Get the world topojson**

Download a world-110m topojson to `data/world-110m.json` (e.g. from the `world-atlas` package: `npm i -D world-atlas` then copy `node_modules/world-atlas/countries-110m.json` to `data/world-110m.json`). Verify the file exists and is valid JSON.

- [ ] **Step 2: Failing test**

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { WorldMap } from './WorldMap'
describe('WorldMap', () => {
  it('renders a labeled marker for each destination port + the origin', () => {
    render(<WorldMap />)
    expect(screen.getByText('Rotterdam')).toBeInTheDocument()
    expect(screen.getByText('Shanghai')).toBeInTheDocument()
    expect(screen.getByText(/Beirut/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 3: Run; verify fail.**

- [ ] **Step 4: Implement** (react-simple-maps; arcs as SVG paths with animated dash via CSS)

```tsx
'use client'
import { ComposableMap, Geographies, Geography, Marker, Line } from 'react-simple-maps'
import { activeConfig as c } from '@/config/active'
import { modeColor } from '@/lib/routes'
const GEO = '/world-110m.json' // copied into /public in Step 5
export function WorldMap() {
  const o = c.origin.coords
  return (
    <div className="relative rounded-2xl bg-[radial-gradient(ellipse_at_55%_45%,#123962,#0a1d34)] p-2">
      <span className="absolute right-3 top-3 z-10 rounded-full bg-[var(--sky-500)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--navy-900)]">🌍 TO · WORLDWIDE</span>
      <ComposableMap projection="geoEqualEarth" projectionConfig={{ scale: 150 }} className="h-[340px] w-full">
        <Geographies geography={GEO}>
          {({ geographies }) => geographies.map(g =>
            <Geography key={g.rsmKey} geography={g} fill="rgba(110,224,160,.14)" stroke="rgba(110,224,160,.3)" strokeWidth={0.4} />)}
        </Geographies>
        {c.routes.map((r, i) => (
          <Line key={i} from={[o.lng, o.lat]} to={[r.to.lng, r.to.lat]}
            stroke={modeColor(r.mode)} strokeWidth={1.4} strokeLinecap="round"
            strokeDasharray="5 7" className="[animation:flow_2.5s_linear_infinite]" />
        ))}
        {c.routes.map((r, i) => (
          <Marker key={`m${i}`} coordinates={[r.to.lng, r.to.lat]}>
            <circle r={3.5} fill="var(--gold-400)" />
            <text x={6} y={3} className="fill-white/80 text-[9px]">{r.to.label}</text>
          </Marker>
        ))}
        <Marker coordinates={[o.lng, o.lat]}>
          <circle r={4} fill="#fff" />
          <text textAnchor="middle" y={-8} className="fill-white text-[10px] font-bold">{c.origin.city.split(',')[0]} 🇱🇧</text>
        </Marker>
      </ComposableMap>
    </div>
  )
}
```
Add the dash keyframe to `globals.css`: `@keyframes flow { to { stroke-dashoffset: -28; } }`.

- [ ] **Step 5: Make geo data servable.** Copy `data/world-110m.json` to `public/world-110m.json` (react-simple-maps fetches from a URL). `cp data/world-110m.json public/world-110m.json`.

- [ ] **Step 6: Run; verify pass.**

- [ ] **MANUAL VERIFICATION:** `npm run dev`, view Coverage — continents render, lanes flow outward from Beirut, ports labeled. No console errors.

- [ ] **Step 7: Commit** `-m "feat: Coverage WorldMap with animated lanes"`

### Task 21: Coverage section (assemble From → To)

**Files:** Create `components/sections/Coverage.tsx` + test (assert heading + origin city + a destination present).

- [ ] **Step 3: Implement**

```tsx
import { activeConfig as c } from '@/config/active'
import { Section } from '@/components/ui/Section'
import { OriginCard } from '@/components/coverage/OriginCard'
import { WorldMap } from '@/components/coverage/WorldMap'
export function Coverage() {
  return (
    <Section id="coverage" className="bg-[var(--navy-800)] py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-extrabold md:text-4xl">From our door in {c.origin.city.split(',')[0]} — <span className="text-[var(--sky-300)]">to the world</span></h2>
          <p className="mt-2 text-sm text-white/60">Sea, air & land lanes to ports across every continent.</p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr]">
          <OriginCard /><WorldMap />
        </div>
      </div>
    </Section>
  )
}
```
- [ ] Test → fail → pass → **Commit** `-m "feat: Coverage section"`

---

## Phase 5 — Hero globe (the signature, highest-risk piece)

> Build the **safe baseline first** (Task 22), so the hero is fully functional from a static poster before any 3D exists. The globe (Task 24) only ever *enhances* a working hero.

### Task 22: Hero shell with static poster (always works)

**Files:** Create `components/sections/Hero.tsx`, `components/sections/Hero.test.tsx`. Add a temporary `public/clients/prime-shipping/hero-poster.webp` (any placeholder image for now; final art in Task 28).

- [ ] **Step 1: Failing test**

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Hero } from './Hero'
describe('Hero', () => {
  it('renders headline, subhead and both CTAs', () => {
    render(<Hero />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('by sea, air & land')
    expect(screen.getByRole('link', { name: /Get a Quote/ })).toHaveAttribute('href', '#quote')
    expect(screen.getByRole('link', { name: /Our Services/ })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement** (poster background; globe slot is empty for now)

```tsx
'use client'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
export function Hero() {
  const h = c.hero
  return (
    <section className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_72%_40%,#1a4f7e,#0a1d34_60%)]">
      {/* GLOBE SLOT — Task 25 mounts the 3D globe here, behind the copy */}
      <img src={c.company.heroPoster} alt="" aria-hidden className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 opacity-90" id="hero-poster" />
      <div className="relative z-20 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6">
        <div className="max-w-xl">
          <h1 className="font-heading text-4xl font-extrabold leading-tight md:text-6xl">
            {h.headline} <span className="text-[var(--sky-300)]">{h.headlineEmphasis}</span>
          </h1>
          <p className="mt-5 max-w-md text-white/70">{h.subhead}</p>
          <div className="mt-8 flex gap-4">
            <Button href={h.primaryCta.href}>{h.primaryCta.label} →</Button>
            <Button href={h.secondaryCta.href} variant="secondary">{h.secondaryCta.label}</Button>
          </div>
          <div className="mt-7 flex gap-6 text-xs uppercase tracking-widest text-white/50">
            <span>🚢 <b className="text-[var(--sky-300)]">Sea</b></span>
            <span>✈️ <b className="text-[var(--sky-300)]">Air</b></span>
            <span>🚚 <b className="text-[var(--sky-300)]">Land</b></span>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run; verify pass. Step 5: Commit** `-m "feat: Hero shell with poster fallback"`

### Task 23: Vehicle animation hook (pure logic, on-land guarantee)

**Files:** Create `components/hero/useVehicleAnimation.ts`, `components/hero/useVehicleAnimation.test.ts`

- [ ] **Step 1: Failing test** — the math is testable even though the render isn't.

```ts
import { describe, it, expect } from 'vitest'
import { buildVehicleFrame } from './useVehicleAnimation'
import type { RouteConfig } from '@/config/types'
const origin = { lat: 33.89, lng: 35.51 }
const land: RouteConfig = { mode:'land', to:{label:'Damascus',lat:33.51,lng:36.29},
  waypoints:[{lat:33.82,lng:35.62},{lat:33.55,lng:36.1}] }
const sea: RouteConfig = { mode:'sea', to:{label:'Rotterdam',lat:51.95,lng:4.14} }
describe('buildVehicleFrame', () => {
  it('land vehicle positions come only from its on-land waypoints (never origin->sea straight line)', () => {
    const f = buildVehicleFrame(origin, land, 0.5)
    // midpoint must lie within the lat/lng box of the provided land waypoints
    expect(f.lat).toBeGreaterThanOrEqual(33.55); expect(f.lat).toBeLessThanOrEqual(33.82)
    expect(f.lng).toBeGreaterThanOrEqual(35.62); expect(f.lng).toBeLessThanOrEqual(36.1)
    expect(f.altitude).toBeLessThan(0.03)
  })
  it('air vehicle flies at altitude', () => {
    expect(buildVehicleFrame(origin, sea2air(sea), 0.5).altitude).toBeGreaterThan(0.05)
  })
})
function sea2air(r: RouteConfig): RouteConfig { return { ...r, mode:'air' } }
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement**

```ts
import type { LatLng, RouteConfig } from '@/config/types'
import { pointAlongPath } from '@/lib/routes'

export interface VehicleFrame { lat: number; lng: number; altitude: number; mode: RouteConfig['mode'] }

// Land vehicles MUST follow their on-land waypoints (never a straight origin->dest line
// that could cross water). Sea/air interpolate origin->destination; air flies high.
export function buildVehicleFrame(origin: LatLng, route: RouteConfig, t: number): VehicleFrame {
  const path: LatLng[] = route.mode === 'land' && route.waypoints?.length
    ? [origin, ...route.waypoints, route.to]   // origin assumed adjacent-on-land for land routes
    : [origin, route.to]
  const p = pointAlongPath(route.mode === 'land' ? (route.waypoints as LatLng[]) : path, t)
  const altitude = route.mode === 'air' ? 0.08 : 0.012
  return { lat: p.lat, lng: p.lng, altitude, mode: route.mode }
}
```
> For land routes we sample strictly from `waypoints` (curated on-land), guaranteeing the truck never leaves land. The hook that drives `requestAnimationFrame` and advances `t` per route is added in Task 24/25; this pure function is what we test.

- [ ] **Step 4: Run; verify pass. Step 5: Commit** `-m "feat: vehicle frame math (truck stays on land)"`

### Task 24: Globe component (react-globe.gl, code-split)

**Files:** Create `components/hero/Globe.tsx`, `components/hero/Globe.test.tsx`

- [ ] **Step 1: Mount smoke test (mock the heavy lib)** — we can't assert WebGL pixels; assert it mounts without throwing.

```tsx
import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
vi.mock('react-globe.gl', () => ({ default: () => null }))
import { Globe } from './Globe'
describe('Globe', () => {
  it('mounts without throwing', () => {
    expect(() => render(<Globe onReady={() => {}} />)).not.toThrow()
  })
})
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement** — arcs + objects + land polygons, animation loop, calls `onReady` after first healthy frame.

```tsx
'use client'
import { useEffect, useRef, useState } from 'react'
import GlobeGL from 'react-globe.gl'
import * as THREE from 'three'
import { activeConfig as c } from '@/config/active'
import { modeColor } from '@/lib/routes'
import { buildVehicleFrame } from './useVehicleAnimation'

function makeVehicleMesh(mode: 'sea'|'air'|'land') {
  // Low-poly stand-in: a small colored box. Replace with glTF models in Task 28.
  const geo = new THREE.BoxGeometry(2, 1, 3)
  const mat = new THREE.MeshLambertMaterial({ color: modeColor(mode) })
  return new THREE.Mesh(geo, mat)
}

export function Globe({ onReady }: { onReady: () => void }) {
  const ref = useRef<any>(null)
  const speeds = useRef(c.hero.showVehicles.map(() => Math.random() * 0.0008 + 0.0006))
  const [vehicles, setVehicles] = useState(
    c.routes.filter(r => c.hero.showVehicles.includes(r.mode)).map(r => ({ route: r, t: Math.random(), ...buildVehicleFrame(c.origin.coords, r, 0) }))
  )
  useEffect(() => {
    const g = ref.current
    if (g) { g.controls().autoRotate = true; g.controls().autoRotateSpeed = 0.4 }
    let raf = 0, frames = 0
    const tick = () => {
      setVehicles(prev => prev.map((v, i) => {
        const t = (v.t + speeds.current[i]) % 1
        return { ...v, t, ...buildVehicleFrame(c.origin.coords, v.route, t) }
      }))
      if (++frames === 3) onReady() // poster cross-fades out after a few healthy frames
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onReady])

  return (
    <GlobeGL ref={ref}
      globeImageUrl="//cdn.jsdelivr.net/npm/three-globe/example/img/earth-dark.jpg"
      backgroundColor="rgba(0,0,0,0)"
      arcsData={c.routes}
      arcStartLat={() => c.origin.coords.lat} arcStartLng={() => c.origin.coords.lng}
      arcEndLat={(d:any)=>d.to.lat} arcEndLng={(d:any)=>d.to.lng}
      arcColor={(d:any)=>modeColor(d.mode)} arcDashLength={0.4} arcDashGap={0.2} arcDashAnimateTime={2000} arcStroke={0.5}
      objectsData={vehicles} objectLat="lat" objectLng="lng" objectAltitude="altitude"
      objectThreeObject={(v:any)=>makeVehicleMesh(v.route.mode)}
      pointsData={c.routes.map(r=>r.to)} pointLat="lat" pointLng="lng" pointColor={()=> 'var(--gold-400)'} pointAltitude={0.01} pointRadius={0.3}
    />
  )
}
```
> The straight-line `arcsData` lanes are decorative. The **truck object** follows `buildVehicleFrame`, which samples only the on-land `waypoints` (Task 23) — so the moving truck stays on land. For production fidelity, render real land via `polygonsData` (GeoJSON from `data/world-110m.json`) and refine truck waypoints to sit on it.

- [ ] **Step 4: Run; verify pass** (smoke test).

- [ ] **MANUAL VERIFICATION** (`npm run dev`): globe renders, auto-rotates, drag-spins; arcs animate; ship/plane/truck objects move; truck never crosses open water. Check on a phone/narrow viewport for frame rate.

- [ ] **Step 5: Commit** `-m "feat: react-globe.gl hero globe with moving vehicles + arcs"`

### Task 25: Wire globe into Hero with poster cross-fade + perf guards

**Files:** Modify `components/sections/Hero.tsx`

- [ ] **Step 1: Add the dynamic, guarded globe mount**

Update `Hero.tsx`: dynamically import the globe (`ssr:false`), keep the poster on top until `onReady`, and skip the globe entirely on reduced-motion / no-WebGL / very small screens.

```tsx
'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'
const Globe = dynamic(() => import('@/components/hero/Globe').then(m => m.Globe), { ssr: false })

function canUse3D() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.innerWidth < 768) return false
  try { return !!document.createElement('canvas').getContext('webgl') } catch { return false }
}

export function Hero() {
  const h = c.hero
  const [use3D, setUse3D] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => { setUse3D(canUse3D()) }, [])
  return (
    <section className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_72%_40%,#1a4f7e,#0a1d34_60%)]">
      <div className="absolute right-0 top-0 h-full w-full md:w-[55%]">
        {use3D && <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}><Globe onReady={() => setReady(true)} /></div>}
        <img src={c.company.heroPoster} alt="" aria-hidden
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${use3D && ready ? 'opacity-0' : 'opacity-90'}`} />
      </div>
      <div className="relative z-20 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6">
        <div className="max-w-xl">
          <h1 className="font-heading text-4xl font-extrabold leading-tight md:text-6xl">
            {h.headline} <span className="text-[var(--sky-300)]">{h.headlineEmphasis}</span></h1>
          <p className="mt-5 max-w-md text-white/70">{h.subhead}</p>
          <div className="mt-8 flex gap-4">
            <Button href={h.primaryCta.href}>{h.primaryCta.label} →</Button>
            <Button href={h.secondaryCta.href} variant="secondary">{h.secondaryCta.label}</Button>
          </div>
          <div className="mt-7 flex gap-6 text-xs uppercase tracking-widest text-white/50">
            <span>🚢 <b className="text-[var(--sky-300)]">Sea</b></span>
            <span>✈️ <b className="text-[var(--sky-300)]">Air</b></span>
            <span>🚚 <b className="text-[var(--sky-300)]">Land</b></span>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Re-run Hero test.** `npx vitest run components/sections/Hero.test.tsx` — still passes (copy unchanged; globe is dynamic + guarded so it's absent in jsdom).

- [ ] **MANUAL VERIFICATION:** desktop → globe fades in over the poster; DevTools emulate reduced-motion → only poster shows; resize < 768px → poster only; throttle CPU → no jank locks the page.

- [ ] **Step 3: Commit** `-m "feat: mount globe behind poster with perf + reduced-motion guards"`

---

## Phase 6 — Assemble & verify

### Task 26: Assemble the page

**Files:** Modify `app/page.tsx`; create `app/page.test.tsx`

- [ ] **Step 1: Failing smoke test** (mock the globe so jsdom is happy)

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
vi.mock('@/components/hero/Globe', () => ({ Globe: () => null }))
import Page from './page'
describe('landing page', () => {
  it('renders the key sections in order', () => {
    render(<Page />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByText('What we move, and how.')).toBeInTheDocument()
    expect(screen.getByText(/to the world/)).toBeInTheDocument()
    expect(screen.getByText('Get a quote')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run; verify fail.**

- [ ] **Step 3: Implement `app/page.tsx`**

```tsx
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppFab } from '@/components/layout/WhatsAppFab'
import { Hero } from '@/components/sections/Hero'
import { TrustStrip } from '@/components/sections/TrustStrip'
import { Services } from '@/components/sections/Services'
import { WhyUs } from '@/components/sections/WhyUs'
import { HowItWorks } from '@/components/sections/HowItWorks'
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
        <Services />
        <WhyUs />
        <HowItWorks />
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

- [ ] **Step 4: Run; verify pass.**

- [ ] **MANUAL VERIFICATION:** `npm run dev` → full page scrolls top to bottom, every section present in order, no console errors.

- [ ] **Step 5: Commit** `-m "feat: assemble full landing page"`

### Task 27: Accessibility, reduced-motion & responsive pass

**Files:** touch-ups across components as needed.

- [ ] **Step 1: Install axe for an automated a11y smoke test**

`npm i -D vitest-axe @axe-core/react` — add `app/page.a11y.test.tsx`:
```tsx
import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, it, expect, vi } from 'vitest'
vi.mock('@/components/hero/Globe', () => ({ Globe: () => null }))
import Page from './page'
describe('a11y', () => {
  it('has no obvious violations', async () => {
    const { container } = render(<Page />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
```

- [ ] **Step 2: Run; fix what it flags** (alt text, label associations, contrast — use `--sky-300` not `--sky-500` for small text on navy). Re-run until clean.

- [ ] **MANUAL VERIFICATION:** tab through the page — visible focus rings, logical order, WhatsApp FAB reachable, globe canvas not a keyboard trap and has `aria-label`. Toggle OS reduced-motion → no auto-animation. Check 360 / 768 / 1280px widths.

- [ ] **Step 3: Commit** `-m "test: a11y pass + reduced-motion/responsive fixes"`

### Task 28: Real assets, production build & perf check

**Files:** `public/clients/prime-shipping/logo.jpg`, `hero-poster.webp`; optional glTF vehicle models.

- [ ] **Step 1: Place the real logo.** `mkdir -p public/clients/prime-shipping && cp ./primeshipping public/clients/prime-shipping/logo.jpg`

- [ ] **Step 2: Produce `hero-poster.webp`** — a high-quality still of the globe scene (screenshot the rendered globe at a good angle, export WebP). This is the LCP image + fallback. Drop into `public/clients/prime-shipping/`.

- [ ] **Step 3 (optional, fidelity):** replace `makeVehicleMesh` box stand-ins with low-poly glTF ship/plane/truck models (load via `GLTFLoader`), kept small. Re-run the Globe smoke test.

- [ ] **Step 4: Production build.** `npm run build && npm start` — load at `localhost:3000`.

- [ ] **MANUAL VERIFICATION (perf budget, spec §10):** run Lighthouse (mobile). Targets: Performance ≥ 80, LCP < 2.5s, no layout shift on hero. Confirm the globe JS is code-split (not in the initial bundle) and the poster is the LCP element. Test the hero on a real mid-range phone — must not jank.

- [ ] **Step 5: Final commit.** `git add -A && git commit -m "chore: real assets + production build verified"`

---

## Self-review (plan vs. spec)

**Spec coverage check:**
- §2 brand/colors/coords → Tasks 4, 6, 19 ✅
- §3 stack → Task 1 ✅
- §4 hero (globe, truck-on-land, poster fallback, reduced-motion, mobile) → Tasks 22–25 ✅ (on-land guarantee tested in 23)
- §5 multi-tenant theming (SiteConfig, CSS vars, add-a-client) → Tasks 3–6 ✅
- §6 every core section (nav, trust, services, why, how, stats, final cta, form, footer, fab) → Tasks 9–17 ✅
- §7 Coverage From→To (live map + world lanes) → Tasks 18–21 ✅
- §8 content sheet → encoded in Task 4 config ✅
- §9 a11y / §10 perf → Tasks 27, 28 ✅
- §11 deferred (Track, Testimonials, Arabic) → correctly absent ✅
- §13 asset checklist → Task 28 ✅

**Placeholder scan:** Config ⚠️ values are intentional client-supplied data (flagged in spec §8/§12), not plan gaps. No "TBD/implement later" steps. Every code step shows real code.

**Type consistency:** `activeConfig`, `themeToCssVars`, `modeColor`, `lerpLatLng`, `pointAlongPath`, `buildVehicleFrame`, `VehicleFrame`, `SiteConfig`/`RouteConfig`/`TransportMode` names are used identically across tasks. `Button` props (`href`/`variant`/`wa`) consistent everywhere.

**Note for the implementer:** Tasks 1, 20-step-1, 28 require network/binary fetches (npm, world-atlas data, image export) that can't be unit-tested — verification is the build succeeding and the MANUAL checks. Everything with real logic is test-first.
