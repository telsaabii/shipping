# Shipping Landing Page

Multi-tenant shipping company landing page built with Next.js 15, Tailwind CSS, and Framer Motion. One codebase, one config file per client — no component edits needed to white-label a new site.

## Dev commands

```bash
npm run dev      # start dev server at http://localhost:3000
npm test         # run Vitest unit + a11y tests
npm run build    # production build + type-check
npx tsc --noEmit # type-check only
```

## Adding a client (§5.4)

1. **Copy the reference config**

   ```bash
   cp config/clients/prime-shipping.ts config/clients/my-client.ts
   ```

2. **Edit values** in `config/clients/my-client.ts` — company name, colors, routes, copy, contact details.  
   Lines marked `// ⚠️` are placeholders that need real data from the client before going live.

3. **Drop assets** into `public/clients/<slug>/`:
   - `logo.jpg` — square logo, at least 72 × 72 px
   - `hero-poster.webp` — wide hero image, at least 1920 × 1080 px

4. **Point the active config** at your new client:

   ```ts
   // config/active.ts
   import { myClient } from '@/config/clients/my-client'
   export const activeConfig = myClient
   ```

5. `npm run dev` — done. No component edits required.

## Land-route waypoint contract

Routes with `mode: 'land'` **must** include `waypoints`. Every waypoint and every straight segment between consecutive points (including origin → first waypoint and last waypoint → destination) must remain on land. The map interpolates linearly between points, so add intermediate waypoints wherever a straight line would cross water or follow an impossible path. See `config/types.ts` for the full contract comment.

## Tenant font override

By default the site uses the built-in Poppins (headings) and Inter (body) loaded via `next/font`. A tenant can swap typefaces without touching code by setting `fontHeading`/`fontBody` to a concrete font-family string in their config (e.g. `'"DM Sans", sans-serif'`). Loading the font file is the tenant's responsibility — system font stacks work with zero loading. See `lib/theme.ts` for implementation details.

## ⚠️ Placeholder values

Values marked `// ⚠️` throughout the client configs are client-confirmation placeholders. Audit all of them before any public deployment.
