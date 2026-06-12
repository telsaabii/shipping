# Multi-Tenant Shipping Company Landing Page — Design Spec

**Date:** 2026-06-12
**Status:** Approved for implementation (handoff to Fable)
**First tenant:** Prime Shipping (Beirut, Lebanon)

---

## 0. How to read this document

This is a complete design + implementation brief for a **single, high-impact landing page** for a freight / shipping company. It is being built as a **paid proposal**: the goal is to wow a prospective client (Prime Shipping) enough that they commission a full website.

Two non-negotiable framing constraints shape every decision below:

1. **It must impress without failing live.** This page will be demoed in a meeting, possibly on the client's own (older) phone. Nothing may stutter, hang, or break. Wow-factor that risks a crash is worse than no wow-factor.
2. **It must be multi-tenant from day one.** We will pitch the *same* site to several different shipping companies. Re-skinning for a new client must be a **config edit**, never a rebuild. Every brand color, logo, piece of copy, route, stat, and contact detail comes from a per-client config object — there is **zero hardcoded tenant content** in components.

If a requirement ever conflicts, resolve it in this order: **(1) don't break live → (2) stay re-skinnable → (3) maximize wow.**

---

## 1. Goals & non-goals

### Goals
- A single scrolling landing page that reads as a complete, premium, trustworthy shipping-company site.
- A signature, memorable **hero**: an interactive 3D globe that animates Prime's three transport modes (sea / air / land) — a "living version of the logo."
- A **coverage** section that proves worldwide reach by drawing lanes **from Prime's real Beirut HQ → to global ports**.
- Drop-in **multi-tenant theming**: a new client = one new config file + assets.
- Strong conversion path to **Get a Quote** and **WhatsApp**.

### Non-goals (explicitly out of scope for this build)
- Backend / real quote submission / real shipment tracking (forms can POST to a placeholder or mailto; tracking is **not** included).
- The optional **Track Shipment** and **Testimonials** sections (deferred — see §11).
- Arabic / RTL localization (architect for i18n, but ship **English-only** now — see §6.5).
- A CMS. Config is code (TypeScript files), edited by a developer.
- Multi-page routing, blog, auth, e-commerce.

---

## 2. First tenant: Prime Shipping — brand & facts

| Field | Value |
|---|---|
| Company name | **Prime Shipping** |
| Tagline | **"Think local, ship global."** |
| Services | Worldwide import/export by **Sea, Air & Land**; **Customs Clearing**; **Door-to-Door** |
| HQ location | Beirut, Lebanon 🇱🇧 |
| HQ coordinates | **`33.8918743, 35.506568`** |
| Google Maps place | https://www.google.com/maps/place/Prime+Shipping+Lebanon/ (place_id `0x151f179593f3d59d:0x67bbfda17b5cd18f`) |
| Google Maps embed URL | `https://maps.google.com/maps?q=33.8918743,35.506568&z=14&output=embed` (works iframe-embedded, **no API key required**) |
| Logo | Provided JPEG, 394×394, at repo path `./primeshipping` (no extension). Move to `public/clients/prime-shipping/logo.jpg`. |

### Logo description (for context)
A circular navy emblem that **fuses all three transport modes into one mark**: a semi-truck (land), a cargo ship with stacked containers (sea), and a light-blue airplane (air) arcing over the top. Wordmark "PRIME SHIPPING" in heavy navy, tagline "Think local, ship global." in sky-blue beneath. The hero concept deliberately animates this exact triad — hero and logo should reinforce each other.

### Brand palette (extracted from the logo)
Use these as the **default** theme values for Prime. They are tokens, not hardcoded (see §5).

| Token | Hex | Use |
|---|---|---|
| `--navy-900` | `#0a1d34` | Deepest background (hero space, footer) |
| `--navy-800` | `#0e2440` | Section backgrounds, cards |
| `--navy-700` | `#16335a` | **Primary brand navy** (headings on light, logo navy) |
| `--sky-500` | `#5a9fd4` | **Accent / brand sky-blue** (links, highlights, primary CTA) |
| `--sky-300` | `#8fc1e8` | Light accent (route arcs, emphasis text on dark) |
| `--cream-50` | `#f4f3ef` | Light section background (logo's off-white) |
| `--ink-900` | `#0c1722` | Body text on light |
| `--whatsapp` | `#25D366` | WhatsApp buttons only (do not theme) |
| `--gold-400` | `#e8b54a` | Sparing highlight (port markers, "land" route) |

Primary CTA default = sky-blue gradient (`--sky-500` → `#2f6fa8`) with white text. Secondary CTA = ghost/outline on dark, navy outline on light.

### Typography (default pairing — themeable)
- **Headings:** a strong geometric/grotesk sans — **Poppins** or **Sora** (700/800). Tight letter-spacing on large headings.
- **Body:** **Inter** (400/500/600).
- Load via `next/font`. Expose the family names as theme tokens so a client can swap.

---

## 3. Tech stack (verified)

| Concern | Choice | Notes |
|---|---|---|
| Framework | **Next.js (App Router) + React + TypeScript** | Static-exportable; SSG is fine — no server needed. |
| Styling | **Tailwind CSS** + CSS custom properties | Tailwind for layout/utility; CSS variables carry the **theme tokens** so a tenant re-skins without recompiling Tailwind config. |
| 3D globe | **`react-globe.gl`** (wraps `globe.gl` → `three-globe` → Three.js) | **Verified** via Context7 (`/vasturiano/react-globe.gl`, High reputation). Supports the exact pattern we need (custom 3D objects + animated arcs). See §4.2. |
| Scroll / reveal animation | **Framer Motion** | Section reveals, counters, parallax. |
| Number counters | Framer Motion `useInView` + animated value, or `react-countup` | For the "By the numbers" section. |
| Icons | **lucide-react** | Consistent line icons for services/value props. |
| Forms | React Hook Form (client-only validation) | Submits to mailto/placeholder; **no backend**. |
| Map embed (Coverage origin) | Plain `<iframe>` Google Maps embed | No API key needed (uses `output=embed`). |

> If Fable prefers Vite + React over Next.js, that is acceptable — nothing here depends on Next server features. Default to Next.js App Router with static export.

---

## 4. The Hero — "living-logo" globe (the centerpiece)

### 4.1 Concept (LOCKED)
A full-viewport hero. **Left:** headline + subhead + CTAs. **Right (bleeding off the right edge):** an interactive 3D globe on a dark navy "space" background. On the globe, three vehicles continuously travel their own routes, mirroring the logo:

- **✈️ Plane** — flies an **arc above** the surface (high altitude), air-freight lane.
- **🚢 Ship** — travels **on the ocean**, sea-freight lane.
- **🚚 Truck** — drives **strictly on land**, land-freight lane.
- **📦 / 📍 Cargo pins** drop at destination nodes and pulse.
- Glowing **dashed arcs** trace each lane (flowing animation).
- The globe **slowly auto-rotates**; user can **drag to spin** and it has gentle inertia.

Headline (default copy — themeable):
> **Move anything, *anywhere* — by sea, air & land.**
> Worldwide import & export, customs clearing, and true door-to-door delivery. One partner, every leg of the journey.

CTAs: **`Get a Quote →`** (primary, scrolls to quote form) · **`Track a Shipment`** (secondary — for the proposal this can scroll to contact or be a "coming soon"; tracking is out of scope). A small **mode legend** (🚢 Sea · ✈️ Air · 🚚 Land) sits under the CTAs.

### 4.2 🔒 Critical hard requirement: land vehicles stay on land
**The truck must never appear on water.** This was an explicit client correction. Implementation:
- Render real or stylized **land geometry** via globe.gl's `polygonsData` (country GeoJSON), OR, for the stylized version, a **continuous land "strip"/band** that wraps the globe.
- The truck's route is defined as **waypoints that lie on that land geometry only**. The truck interpolates between land waypoints; it is structurally impossible for it to cross ocean.
- The **ship's** waypoints lie only on water. The **plane** ignores this constraint (it flies above everything at positive altitude).

### 4.3 globe.gl API mapping (so the build is unambiguous)
Verified accessors from `globe.gl` / `react-globe.gl`:

- **Vehicles** → the **Objects layer**:
  - `objectsData={vehicles}` — array of `{ lat, lng, altitude, kind, modelRef }`.
  - `objectThreeObject={obj => ...}` — return a Three.js `Object3D` (a low-poly ship / plane / truck model, or a sprite). **Keep models low-poly.**
  - `objectLat` / `objectLng` / `objectAltitude` — position; plane gets a higher altitude (e.g. `0.08`), ship/truck near `0.01`.
  - `objectRotation` + `objectFacesSurface` — orient each vehicle to face its travel direction along the surface.
  - **Animation:** maintain each vehicle's progress `t ∈ [0,1]` along its route's waypoint list; on each `requestAnimationFrame`, advance `t`, interpolate lat/lng (great-circle or simple lerp), update the array, and let globe.gl re-render only moved objects.
- **Lanes** → the **Arcs layer**:
  - `arcsData={routes}`, `arcStartLat/Lng`, `arcEndLat/Lng`.
  - `arcColor` per mode (air = `--sky-300`, sea = `#7fe0c0`, land = `--gold-400`).
  - `arcDashLength`, `arcDashGap`, `arcDashAnimateTime` → the flowing dashed-lane effect (no custom code needed).
- **Pins** → the **Points** or **HTML elements** layer at destination coords, with a pulse.
- **Land** → `polygonsData` (GeoJSON) with low opacity fill in `--green`-ish, or the stylized strip.
- Globe texture: a dark/blue earth (e.g. blue-marble-style or a custom navy texture) consistent with `--navy`.

### 4.4 🛡️ Reliability & performance (this is what makes it pitch-safe)
- **Static poster fallback:** render a high-quality still image of the hero scene (`hero-poster.webp`) *immediately*; mount the 3D globe behind it and cross-fade in **only after** Three.js has loaded and a `requestAnimationFrame` confirms a healthy frame. If WebGL is unavailable or the scene errors, **keep the poster** — the hero still looks finished.
- **`prefers-reduced-motion`:** if set, **do not animate** — show the poster (or a still globe with no moving vehicles).
- **Mobile / low-power:** cap `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`; reduce object count; consider showing the poster on very small / low-DPR devices. Lazy-load the globe (dynamic import, `ssr: false`) so it never blocks first paint.
- **Performance budget:** hero interactive < ~2.5s on a mid-range phone; globe bundle code-split out of the initial JS; total models + textures kept lean (low-poly models, compressed textures).
- Pause the animation loop when the hero is scrolled out of view (`IntersectionObserver`).

---

## 5. Multi-tenant theming architecture (the core engineering requirement)

### 5.1 Principle
Every component reads from **(a) CSS custom properties** for visuals and **(b) a typed `SiteConfig` object** for content. Adding a client = create one config file + drop assets in a folder. No component edits.

### 5.2 Suggested structure
```
/config
  /clients
    prime-shipping.ts      // SiteConfig for Prime
    <next-client>.ts
  active.ts                // exports the current tenant's config
/public
  /clients
    /prime-shipping
      logo.jpg
      hero-poster.webp
/components   // 100% tenant-agnostic; consume SiteConfig + CSS vars
/data
  world-countries.geojson  // shared land geometry for globe
```
Theme colors are injected once at the root (e.g. in `app/layout.tsx`) by writing the active config's palette into `:root { --navy-700: ...; --sky-500: ...; }` via a style tag or inline `style`. Tailwind utilities reference these vars (e.g. `bg-[var(--navy-800)]`) or via Tailwind theme extension mapped to the vars.

### 5.3 `SiteConfig` schema (authoritative — build to this)
```ts
interface SiteConfig {
  company: {
    name: string;            // "Prime Shipping"
    tagline: string;         // "Think local, ship global."
    logo: string;            // "/clients/prime-shipping/logo.jpg"
    heroPoster: string;      // "/clients/prime-shipping/hero-poster.webp"
  };
  theme: {
    navy900: string; navy800: string; navy700: string;
    sky500: string; sky300: string; cream50: string;
    ink900: string; gold400: string;
    ctaFrom: string; ctaTo: string;       // primary CTA gradient
    fontHeading: string; fontBody: string;
  };
  hero: {
    headline: string;        // may include <em> emphasis markup or token
    headlineEmphasis: string;
    subhead: string;
    primaryCta: { label: string; href: string };   // "Get a Quote" -> "#quote"
    secondaryCta: { label: string; href: string };
    showVehicles: ('sea'|'air'|'land')[];           // which modes animate
  };
  origin: {                  // the "FROM" of the coverage map
    label: string;           // "Prime Shipping HQ"
    city: string;            // "Beirut, Lebanon"
    coords: { lat: number; lng: number };           // 33.8918743, 35.506568
    mapsEmbedUrl: string;    // the output=embed iframe URL
  };
  routes: Array<{            // drives BOTH hero globe and coverage map
    mode: 'sea' | 'air' | 'land';
    to: { label: string; lat: number; lng: number }; // e.g. "Rotterdam"
    // origin is always config.origin.coords
    waypoints?: { lat: number; lng: number }[];      // required for 'land' (must be on-land)
  }>;
  trustStrip: { stats?: string[]; logos?: string[] };  // "120+ countries", etc.
  services: Array<{ icon: string; title: string; blurb: string }>;  // the 5 pillars
  valueProps: Array<{ icon: string; title: string; text: string }>;
  howItWorks: Array<{ step: number; title: string; text: string; icon: string }>;
  stats: Array<{ value: number; suffix?: string; label: string }>;
  finalCta: { heading: string; primary: {label:string;href:string}; whatsapp: string };
  contact: {
    address: string;
    phone: string;
    whatsapp: string;        // full intl number for wa.me link
    email: string;
    mapsEmbedUrl: string;
  };
  quoteForm: {
    fields: ('origin'|'destination'|'cargoType'|'weight'|'name'|'email'|'phone'|'message')[];
    submitTo: string;        // mailto: or placeholder endpoint
  };
  footer: { columns: Array<{ heading: string; links: {label:string;href:string}[] }>;
            social: {platform:string;href:string}[];
            certifications?: string[]; };
}
```

### 5.4 Adding a new client (the test of success)
1. `cp config/clients/prime-shipping.ts config/clients/acme-freight.ts`
2. Edit colors, copy, logo path, `origin.coords`, `routes`, `services`, `stats`, `contact`.
3. Drop `logo` + `heroPoster` in `public/clients/acme-freight/`.
4. Point `config/active.ts` at the new config.
5. Done — no component touched.

---

## 6. Section-by-section spec (core sections only)

Order top→bottom. Each section is a tenant-agnostic component fed by `SiteConfig`. Sections reveal on scroll (Framer Motion fade/slide-up, ~0.5s, staggered children).

### 6.0 Sticky Navbar — `core`
- Left: logo + company name. Center/right: links — Services, Coverage, How it works, Contact. Right: **`Get a Quote`** button + a phone/WhatsApp icon link.
- Transparent over the hero; on scroll past hero, gains a solid `--navy-800` background + subtle shadow and shrinks slightly.
- Mobile: hamburger → slide-in drawer. CTA stays visible.

### 6.1 Hero — `core` · 🔄 routes
See **§4** (full detail). The signature section.

### 6.2 Trust strip — `core` · 🔄
- Thin full-width band directly under the hero, `--navy-800`.
- Renders `trustStrip.stats` as inline items separated by dots: e.g. **"120+ countries · 24/7 support · 20+ years · IATA / FIATA member"** — and/or partner/carrier logos (grayscale, low opacity).
- Purpose: instant credibility before the visitor scrolls.

### 6.3 Services — the 5 pillars — `core` · 🔄
- Light (`--cream-50`) or dark section; section heading "What we move, and how."
- **Card grid (5 cards)** from `services[]`: **Sea Freight, Air Freight, Land Freight, Customs Clearing, Door-to-Door.** Each card: lucide icon in brand sky-blue, title, 1–2 line blurb, hover lift + subtle border glow.
- Default copy:
  - **Sea Freight** — FCL & LCL container shipping across every major trade lane, at the best rates.
  - **Air Freight** — Fast, reliable air cargo when time matters — express and consolidated.
  - **Land Freight** — Trucking and overland transport for regional and last-mile delivery.
  - **Customs Clearing** — In-house Lebanese customs expertise that clears your cargo without the headaches. *(Key differentiator — emphasize.)*
  - **Door-to-Door** — One partner from origin pickup to final delivery. You never coordinate a hand-off.
- Responsive: 5→3→2→1 columns.

### 6.4 Why Prime — value props — `core`
- Section heading "Why shippers choose Prime."
- 4–6 items from `valueProps[]`, icon + title + short text. Defaults: **In-house customs expertise 🇱🇧**, **True door-to-door**, **A dedicated agent for every shipment**, **Real-time updates**, **WhatsApp support**, **Fully insured cargo**.
- Layout: 2- or 3-column icon list, or alternating left/right.

### 6.5 How it works — 4 steps — `core`
- Heading "Shipping with Prime is simple."
- Horizontal 4-step timeline from `howItWorks[]`: **1) Request a quote → 2) We pick up → 3) Customs & transit → 4) Delivered to your door.** Each step: number badge, icon, title, one line. Connecting line/arrow between steps (animated draw on scroll). Stacks vertically on mobile.

### 6.6 Coverage — "From → To" — `core` · 🔄  *(see §7 for full detail)*

### 6.7 By the numbers — `core` · 🔄
- Dark band. 3–4 **animated counters** from `stats[]` that count up when scrolled into view: e.g. **shipments delivered, countries served, on-time %, tons moved/yr.** Large numbers in white/sky, labels beneath. (Placeholder values until Prime supplies real ones — mark clearly.)

### 6.8 Final CTA band — `core`
- Full-width, high-contrast (navy→sky gradient). `finalCta.heading` ("Ready to ship worldwide?") + primary **`Get a Quote`** + **WhatsApp** button. Catches non-converters.

### 6.9 Quote / Contact form — `core` — the conversion goal
- Two-column: **left** = form (`quoteForm.fields`): Origin, Destination, Cargo type, Weight, Name, Email, Phone, Message. Client-side validation. Submit → mailto/placeholder (no backend). **right** = contact card: address, phone, **WhatsApp (green) button**, email, and a small **Google Maps embed** of the HQ (`contact.mapsEmbedUrl`).
- Success state: inline thank-you message (no page nav).

### 6.10 Footer — `core` · 🔄
- `--navy-900`. Columns from `footer.columns` (Services, Quick links, Contact), social icons, certifications, copyright. Logo repeated. (Future: 🌐 EN/AR toggle slot — render only if i18n enabled; off for now.)

### 6.11 Global UX rules
- **WhatsApp is first-class:** a floating WhatsApp FAB (bottom-right) persists on scroll, plus buttons in nav, final CTA, and contact. Links use `https://wa.me/<number>`.
- Smooth-scroll for in-page anchors. Respect `prefers-reduced-motion` everywhere (disable parallax/auto-animations, keep content visible).
- Fully responsive; mobile-first. Test the hero on a real mid-range Android.

---

## 7. Coverage section — detailed spec (client-requested)

A dedicated, two-part "From → To" layout proving worldwide reach.

**Heading (centered):** "From our door in Beirut — *to the world*." Sub: "Sea, air & land lanes to 120+ ports across every continent."

**Layout:** grid, `~240px` origin column + flexible map column (stacks on mobile, origin on top).

### 7.1 Origin ("FROM") card
- Badge **"📍 FROM · ORIGIN"**.
- **Live Google Maps `<iframe>`** of Prime's exact location: `src="https://maps.google.com/maps?q=33.8918743,35.506568&z=14&output=embed"` (no API key). `loading="lazy"`, ~150px tall, slight desaturation filter to fit the palette.
- Meta: **Prime Shipping HQ**, "Beirut, Lebanon 🇱🇧", "33.8919° N, 35.5066° E", and a **WhatsApp** button.
- Origin is `config.origin` → fully re-skinnable per client.

### 7.2 Destination ("TO") map
- Badge **"🌍 TO · WORLDWIDE"**.
- A **flat world map** (equirectangular) with **animated lanes flowing out of Beirut** to global ports. Flat (not globe) is intentional here: lanes + port labels are far more legible on a rectangle than wrapped on a sphere.
- Ports = `routes[].to`. Each: pulsing marker + label (e.g. Rotterdam, New York, Jebel Ali, Shanghai, Singapore, Lagos). Lanes colored by mode (sea/air/land).
- **Same `routes` JSON as the hero globe** — one dataset, two renderers (sphere in hero, plane here). Build the route data once.
- Implementation options (Fable's choice): (a) `react-simple-maps` / D3-geo equirectangular + SVG arcs with animated `stroke-dashoffset`; (b) a styled `react-globe.gl` in flat/2D mode; (c) hand-built SVG world. Prefer (a) for crisp labels + small bundle. Arcs animate with a flowing dash.
- Land/ocean styling consistent with brand navy + sky.

---

## 8. Content sheet for Prime (so Fable doesn't write filler)

- **Headline:** "Move anything, *anywhere* — by sea, air & land."
- **Subhead:** "Worldwide import & export, customs clearing, and true door-to-door delivery. One partner, every leg of the journey."
- **Tagline (nav/footer):** "Think local, ship global."
- **Services / Value props / How-it-works copy:** see §6.3–6.5 defaults.
- **Trust strip (placeholder):** "120+ countries · 24/7 support · 20+ years experience · IATA / FIATA member" — ⚠️ confirm real figures with Prime.
- **Stats (placeholder):** 50,000+ shipments · 120 countries · 98% on-time · 250k tons/yr — ⚠️ placeholders, mark as such.
- **Example ports for routes:** Rotterdam (sea), Jebel Ali/Dubai (sea), Shanghai (sea), Singapore (sea), New York (air), Lagos (sea) — ⚠️ examples; replace with Prime's real lanes.
- **Contact:** address, phone, WhatsApp, email — ⚠️ to be supplied by Prime (Google Maps location is known; coords in §2).

> All ⚠️ items are placeholders the client must confirm. Render them so they look intentional, not broken.

---

## 9. Accessibility & responsiveness
- Semantic landmarks (`<header> <main> <section> <footer>`), one `<h1>` (hero headline), logical heading order.
- Color contrast ≥ WCAG AA (navy/white passes; check sky-on-navy for body text — use `--sky-300` not `--sky-500` for small text on dark).
- All interactive elements keyboard-reachable + visible focus rings; globe canvas has an `aria-label` and is not a keyboard trap; provide a text alternative ("Animated globe showing Prime's sea, air and land routes").
- `prefers-reduced-motion: reduce` → static poster, no auto-animation, no parallax.
- Mobile breakpoints: ~360 / 768 / 1024 / 1280. Hero scene gracefully degrades to poster on small/low-DPR.

---

## 10. Performance budget
- LCP < 2.5s mid-range mobile; hero poster is the LCP image (preloaded), globe loads after.
- Globe/Three.js code-split via dynamic import (`ssr:false`); not in the initial bundle.
- Images: WebP/AVIF, sized, lazy below the fold. Google Maps iframes lazy-loaded.
- Low-poly models; compressed globe texture; pixel ratio capped on mobile; animation loop paused off-screen.

---

## 11. Out of scope / deferred (do not build now)
- Track Shipment section, Testimonials section.
- Arabic / RTL (keep code i18n-ready: centralize strings, avoid hardcoded direction).
- Real backend, real tracking, CMS, multi-page.
- About/Team, Industries, FAQ, Blog sections.

---

## 12. Open items to confirm with the user / Prime
1. Real stats, trust-strip figures, and actual shipping lanes (placeholders used until then).
2. Real contact details (phone, WhatsApp number, email, full address).
3. Vehicle model style: stylized low-poly (recommended) vs. icon sprites — Fable to choose what hits the perf budget while staying on-brand.
4. Confirm Next.js (default) vs Vite is fine for Fable's workflow.

---

## 13. Asset checklist for Fable
- [ ] `logo.jpg` (have it — `./primeshipping`, move into `public/clients/prime-shipping/`).
- [ ] `hero-poster.webp` — high-quality still of the hero globe scene (fallback + LCP).
- [ ] Low-poly **ship**, **plane**, **truck** models (glTF) or sprite equivalents, in brand blues.
- [ ] Globe earth texture (dark/navy variant).
- [ ] `world-countries.geojson` (shared land geometry; for truck-on-land + coverage map).
- [ ] lucide-react icons for services/value-props/steps.

---

## Appendix A — Session mockups (reference)
Interactive mockups produced during brainstorming live in:
`.superpowers/brainstorm/68795-1781266759/content/` — `hero-v3.html` (living-logo globe), `sections-blueprint.html` (full stack), `coverage-section.html` (From→To). Open via the brainstorm server, or any browser, for visual intent.
