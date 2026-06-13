# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev        # dev server at http://localhost:3000
npm test           # Vitest unit + a11y tests (single run)
npm run test:watch # Vitest in watch mode
npx tsc --noEmit   # type-check only (no emit)
npm run build      # production build
npm run lint       # ESLint
```

Run a single test file: `npx vitest run path/to/file.test.tsx`

## Architecture

> **Current state: hero-only.** The site has been stripped back to the Hero section as the foundation for a from-scratch rebuild. Everything else (navbar, footer, the other content sections, the shipping-journey 3D scene, the coverage map) has been removed, and `SiteConfig` has been trimmed to the five fields the hero reads (`company`, `theme`, `hero`, `origin`, `routes`). New sections get re-added to `app/page.tsx` and their config fields back to `config/types.ts` as the rebuild progresses.

**Config-driven multi-tenancy.** Every visible string, color, and route comes from `config/active.ts`, which re-exports one client config from `config/clients/`. Components never hardcode copy — they import `activeConfig`. To white-label a new tenant, copy a client config, edit values, drop assets in `public/clients/<slug>/`, and update `config/active.ts`. No component edits are needed.

**Data flow:** `config/types.ts` → `SiteConfig` schema → `config/clients/*.ts` → `config/active.ts` → all components via `import { activeConfig } from '@/config/active'`.

**Theme injection.** `lib/theme.ts:themeToCssVars()` converts the config's theme object to CSS custom properties (`--navy-900`, `--sky-500`, etc.) applied inline on `<body>` in `app/layout.tsx`. Tailwind classes reference these vars (e.g. `bg-[var(--navy-900)]`). Font overrides: configs that use `'var(--font-heading)'` keep the default next/font Poppins/Inter; configs with a concrete font-family string override the CSS variable.

**Hero renderer hierarchy.** The hero section uses three progressive fallbacks:
1. `hero-poster.webp` (always rendered, fades out once Globe is ready)
2. `Globe` component (WebGL via `react-globe.gl` + Three.js) — loaded dynamically (`next/dynamic`, SSR disabled), enabled only when WebGL is available, viewport ≥ 768 px, and `prefers-reduced-motion` is off
3. `GlobeErrorBoundary` wraps the Globe so WebGL crashes degrade silently to the poster

**Route/vehicle animation.** `lib/routes.ts` provides `pointAlongPath()` for interpolating vehicle positions. `components/hero/useVehicleAnimation.ts:buildVehicleFrame()` handles the land/sea/air altitude split and the land-waypoint contract (land routes must never go over water — `waypoints` arrays are required and must be curated). `Globe.tsx` runs an rAF loop mutating vehicle datum objects in place (stable refs so three-globe reuses meshes).

**Page structure.** `app/page.tsx` is one flat list of section components in render order — currently just `<Hero />`. Each section component (`components/sections/`) is self-contained and reads directly from `activeConfig`. Add new sections here as the rebuild progresses.

## Testing

- Vitest + jsdom + `@testing-library/react`
- `vitest-axe` for accessibility testing (`.a11y.test.tsx` files)
- `vitest.setup.ts` stubs `window.matchMedia` and `IntersectionObserver` (both absent in jsdom)
- Globe is always mocked in tests: `vi.mock('@/components/hero/Globe', () => ({ Globe: () => null }))`
- a11y tests skip `color-contrast` (jsdom has no layout engine) and disable iframe analysis
- Path alias `@/` maps to the project root (configured in both `tsconfig.json` and `vitest.config.ts`)

## Key conventions

- All `// ⚠️` comments in client configs are client-confirmation placeholders — audit before any public deployment
- `TransportMode` is `'sea' | 'air' | 'land'`; land routes require `waypoints` — see `config/types.ts` for the water-crossing invariant
